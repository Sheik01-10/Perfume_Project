import mongoose from 'mongoose';
import Order from '../models/Order.js';
import Product, { calculateSizePrice } from '../models/Product.js';

const VALID_COUPONS = {
  FRAGRANCE20: { discountPercent: 20 },
  WELCOME10: { discountPercent: 10 },
  SCENT500: { flatDiscount: 500, minSubtotal: 3000 },
};

/**
 * Generates a unique human-friendly order number (e.g. FH-492817).
 */
const generateOrderNumber = () =>
  `FH-${Math.floor(100000 + Math.random() * 900000)}`;

/**
 * @desc    Create a new order for the authenticated user
 * @route   POST /api/orders
 * @access  Private (mandatory login)
 */
export const createOrder = async (req, res, next) => {
  try {
    const {
      items,
      shippingAddress,
      deliveryMethod = 'express',
      paymentMethod,
      paymentDetails = {},
      couponCode,
      notes = '',
      saveAddress = true,
    } = req.body;

    // Fetch all referenced products from MongoDB
    const productIds = [...new Set(items.map((item) => item.productId))];
    const dbProducts = await Product.find({ id: { $in: productIds } });
    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    // Aggregate quantities per product to validate stock availability
    const requestedQtyByProduct = new Map();
    const orderItems = [];
    let subtotal = 0;

    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) {
        res.status(404);
        return next(new Error(`Product "${item.productId}" is no longer available.`));
      }

      const size = Number(item.size) || product.sizes?.[0] || 100;
      const quantity = Math.max(1, parseInt(item.quantity, 10) || 1);

      const currentTotalQty = (requestedQtyByProduct.get(product.id) || 0) + quantity;
      if (!product.inStock || product.stock < currentTotalQty) {
        res.status(400);
        return next(
          new Error(
            `Insufficient stock for ${product.name}. Available: ${product.stock}.`
          )
        );
      }
      requestedQtyByProduct.set(product.id, currentTotalQty);

      const unitPrice = calculateSizePrice(product.price, size);
      subtotal += unitPrice * quantity;

      orderItems.push({
        product: product._id,
        productId: product.id,
        name: product.name,
        brand: product.brand,
        image: product.image,
        size,
        price: unitPrice,
        quantity,
      });
    }

    // Authoritative coupon calculation on backend
    let couponDiscount = 0;
    let appliedCode = null;
    if (couponCode) {
      const cleanCode = String(couponCode).trim().toUpperCase();
      const rule = VALID_COUPONS[cleanCode];
      if (rule) {
        if (rule.discountPercent) {
          couponDiscount = Math.round((subtotal * rule.discountPercent) / 100);
          appliedCode = cleanCode;
        } else if (rule.flatDiscount && subtotal >= (rule.minSubtotal || 0)) {
          couponDiscount = rule.flatDiscount;
          appliedCode = cleanCode;
        }
      }
    }

    const deliveryFee = subtotal === 0 || subtotal >= 2500 ? 0 : 150;
    const total = Math.max(0, subtotal - couponDiscount + deliveryFee);

    // Decrement product stock in MongoDB
    for (const [slugId, qty] of requestedQtyByProduct.entries()) {
      const product = productMap.get(slugId);
      product.stock = Math.max(0, product.stock - qty);
      product.inStock = product.stock > 0;
      await product.save();
    }

    // Sanitize payment metadata (never store sensitive CVV or full card numbers)
    const cleanPaymentDetails = {
      upiId: paymentMethod === 'upi' ? String(paymentDetails.upiId || '').trim() : '',
      cardLast4:
        paymentMethod === 'card' && paymentDetails.cardNumber
          ? String(paymentDetails.cardNumber).replace(/\D/g, '').slice(-4)
          : '',
      status: paymentMethod === 'cod' ? 'Cash on Delivery' : 'Paid (Demo)',
    };

    // Ensure unique orderNumber
    let orderNumber = generateOrderNumber();
    while (await Order.exists({ orderNumber })) {
      orderNumber = generateOrderNumber();
    }

    const order = await Order.create({
      user: req.user._id,
      orderNumber,
      items: orderItems,
      shippingAddress: {
        fullName: shippingAddress.fullName.trim(),
        email: shippingAddress.email.trim(),
        phone: shippingAddress.phone.trim(),
        street: shippingAddress.street.trim(),
        city: shippingAddress.city.trim(),
        state: shippingAddress.state?.trim() || '',
        pincode: shippingAddress.pincode.trim(),
      },
      deliveryMethod,
      paymentMethod,
      paymentDetails: cleanPaymentDetails,
      couponCode: appliedCode,
      subtotal,
      couponDiscount,
      deliveryFee,
      total,
      notes: String(notes || '').trim(),
      status: 'Confirmed',
    });

    // Clear user's cart & optionally save shipping address to profile
    req.user.cart = [];
    req.user.appliedCouponCode = null;

    if (saveAddress) {
      const duplicate = req.user.savedAddresses.some(
        (addr) =>
          addr.street.toLowerCase() === shippingAddress.street.trim().toLowerCase() &&
          addr.pincode === shippingAddress.pincode.trim()
      );
      if (!duplicate) {
        const isFirst = req.user.savedAddresses.length === 0;
        req.user.savedAddresses.push({
          label: 'Shipping',
          fullName: shippingAddress.fullName.trim(),
          phone: shippingAddress.phone.trim(),
          street: shippingAddress.street.trim(),
          city: shippingAddress.city.trim(),
          state: shippingAddress.state?.trim() || '',
          pincode: shippingAddress.pincode.trim(),
          isDefault: isFirst,
        });
      }
    }

    await req.user.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully.',
      order,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all orders placed by the logged-in user
 * @route   GET /api/orders/myorders
 * @access  Private
 */
export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single order by MongoDB ID or orderNumber (owner only)
 * @route   GET /api/orders/:id
 * @access  Private
 */
export const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const filter = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { orderNumber: id }] }
      : { orderNumber: id };

    const order = await Order.findOne(filter).lean();

    if (!order) {
      res.status(404);
      return next(new Error('Order not found.'));
    }

    if (order.user.toString() !== req.user._id.toString()) {
      res.status(403);
      return next(new Error('Not authorized to view this order.'));
    }

    res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    next(error);
  }
};
