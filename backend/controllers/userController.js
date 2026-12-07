import Product, { calculateSizePrice } from '../models/Product.js';

/**
 * Helper to hydrate stored user cart items with full Product details from MongoDB.
 */
const hydrateCartItems = async (rawCart = []) => {
  if (!Array.isArray(rawCart) || rawCart.length === 0) return [];

  const productIds = [...new Set(rawCart.map((item) => item.productId))];
  const products = await Product.find({ id: { $in: productIds } }).lean();
  const productMap = new Map(products.map((p) => [p.id, p]));

  return rawCart
    .map((item) => {
      const product = productMap.get(item.productId);
      if (!product) return null;
      const size = Number(item.size) || product.sizes?.[0] || 100;
      return {
        itemKey: `${product.id}-${size}`,
        productId: product.id,
        product,
        size,
        price: calculateSizePrice(product.price, size),
        originalPrice: calculateSizePrice(product.originalPrice, size),
        quantity: Math.max(1, Number(item.quantity) || 1),
      };
    })
    .filter(Boolean);
};

/**
 * Helper to fetch populated wishlist products in the user's saved order.
 */
const hydrateWishlistProducts = async (wishlistIds = []) => {
  if (!Array.isArray(wishlistIds) || wishlistIds.length === 0) return [];
  const products = await Product.find({ id: { $in: wishlistIds } }).lean();
  const productMap = new Map(products.map((p) => [p.id, p]));
  return wishlistIds.map((id) => productMap.get(id)).filter(Boolean);
};

/**
 * @desc    Get authenticated user's profile
 * @route   GET /api/users/profile
 * @access  Private
 */
export const getUserProfile = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      user: req.user.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update authenticated user's profile info (name, phone, aiProfile)
 * @route   PUT /api/users/profile
 * @access  Private
 */
export const updateUserProfile = async (req, res, next) => {
  try {
    const { name, phone, aiProfile } = req.body || {};

    if (name !== undefined) {
      if (typeof name !== 'string' || name.trim().length < 2) {
        res.status(400);
        return next(new Error('Name must be at least 2 characters long.'));
      }
      req.user.name = name.trim();
    }

    if (phone !== undefined) {
      req.user.phone = String(phone).trim();
    }

    if (aiProfile && typeof aiProfile === 'object') {
      req.user.aiProfile = {
        ...(req.user.aiProfile || {}),
        ...aiProfile,
      };
    }

    const updatedUser = await req.user.save();

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUser.toSafeObject(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all saved delivery addresses
 * @route   GET /api/users/addresses
 * @access  Private
 */
export const getAddresses = async (req, res, next) => {
  try {
    res.status(200).json({
      success: true,
      addresses: req.user.savedAddresses || [],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a new saved delivery address
 * @route   POST /api/users/addresses
 * @access  Private
 */
export const addAddress = async (req, res, next) => {
  try {
    const { label, fullName, phone, street, city, state, pincode, isDefault } = req.body || {};

    if (!fullName?.trim() || !phone?.trim() || !street?.trim() || !city?.trim() || !pincode?.trim()) {
      res.status(400);
      return next(new Error('Please fill in all required address fields.'));
    }

    const makeDefault = Boolean(isDefault) || req.user.savedAddresses.length === 0;
    if (makeDefault) {
      req.user.savedAddresses.forEach((addr) => {
        addr.isDefault = false;
      });
    }

    req.user.savedAddresses.push({
      label: label?.trim() || 'Home',
      fullName: fullName.trim(),
      phone: phone.trim(),
      street: street.trim(),
      city: city.trim(),
      state: state?.trim() || '',
      pincode: pincode.trim(),
      isDefault: makeDefault,
    });

    await req.user.save();

    res.status(201).json({
      success: true,
      message: 'Address saved successfully.',
      addresses: req.user.savedAddresses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing saved address
 * @route   PUT /api/users/addresses/:addressId
 * @access  Private
 */
export const updateAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;
    const address = req.user.savedAddresses.id(addressId);

    if (!address) {
      res.status(404);
      return next(new Error('Saved address not found.'));
    }

    const { label, fullName, phone, street, city, state, pincode, isDefault } = req.body || {};

    if (isDefault) {
      req.user.savedAddresses.forEach((addr) => {
        addr.isDefault = false;
      });
      address.isDefault = true;
    }

    if (label !== undefined) address.label = label.trim() || 'Home';
    if (fullName !== undefined) address.fullName = fullName.trim();
    if (phone !== undefined) address.phone = phone.trim();
    if (street !== undefined) address.street = street.trim();
    if (city !== undefined) address.city = city.trim();
    if (state !== undefined) address.state = state.trim();
    if (pincode !== undefined) address.pincode = pincode.trim();

    await req.user.save();

    res.status(200).json({
      success: true,
      message: 'Address updated successfully.',
      addresses: req.user.savedAddresses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a saved address
 * @route   DELETE /api/users/addresses/:addressId
 * @access  Private
 */
export const deleteAddress = async (req, res, next) => {
  try {
    const { addressId } = req.params;
    const address = req.user.savedAddresses.id(addressId);

    if (!address) {
      res.status(404);
      return next(new Error('Saved address not found.'));
    }

    const wasDefault = address.isDefault;
    address.deleteOne();

    if (wasDefault && req.user.savedAddresses.length > 0) {
      req.user.savedAddresses[0].isDefault = true;
    }

    await req.user.save();

    res.status(200).json({
      success: true,
      message: 'Address deleted successfully.',
      addresses: req.user.savedAddresses,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's wishlist products from MongoDB
 * @route   GET /api/users/wishlist
 * @access  Private
 */
export const getWishlist = async (req, res, next) => {
  try {
    const products = await hydrateWishlistProducts(req.user.wishlist);
    res.status(200).json({
      success: true,
      wishlistIds: req.user.wishlist,
      products,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle a perfume in the user's MongoDB wishlist
 * @route   POST /api/users/wishlist/toggle
 * @access  Private
 */
export const toggleWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body || {};
    if (!productId) {
      res.status(400);
      return next(new Error('productId is required.'));
    }

    const existsInDb = await Product.exists({ id: productId });
    if (!existsInDb) {
      res.status(404);
      return next(new Error('Perfume product not found.'));
    }

    const idx = req.user.wishlist.indexOf(productId);
    let added = false;
    if (idx > -1) {
      req.user.wishlist.splice(idx, 1);
    } else {
      req.user.wishlist.push(productId);
      added = true;
    }

    await req.user.save();
    const products = await hydrateWishlistProducts(req.user.wishlist);

    res.status(200).json({
      success: true,
      added,
      wishlistIds: req.user.wishlist,
      products,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Remove a perfume from the user's MongoDB wishlist
 * @route   DELETE /api/users/wishlist/:productId
 * @access  Private
 */
export const removeFromWishlist = async (req, res, next) => {
  try {
    const { productId } = req.params;
    req.user.wishlist = req.user.wishlist.filter((id) => id !== productId);
    await req.user.save();
    const products = await hydrateWishlistProducts(req.user.wishlist);

    res.status(200).json({
      success: true,
      wishlistIds: req.user.wishlist,
      products,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Merge guest localStorage wishlist IDs into MongoDB wishlist on login
 * @route   POST /api/users/wishlist/merge
 * @access  Private
 */
export const mergeWishlist = async (req, res, next) => {
  try {
    const { productIds } = req.body || {};
    if (Array.isArray(productIds) && productIds.length > 0) {
      const validProducts = await Product.find({ id: { $in: productIds } })
        .select('id')
        .lean();
      const validSet = new Set(validProducts.map((p) => p.id));

      for (const pid of productIds) {
        if (validSet.has(pid) && !req.user.wishlist.includes(pid)) {
          req.user.wishlist.push(pid);
        }
      }
      await req.user.save();
    }

    const products = await hydrateWishlistProducts(req.user.wishlist);
    res.status(200).json({
      success: true,
      wishlistIds: req.user.wishlist,
      products,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's persisted cart from MongoDB
 * @route   GET /api/users/cart
 * @access  Private
 */
export const getCart = async (req, res, next) => {
  try {
    const items = await hydrateCartItems(req.user.cart);
    res.status(200).json({
      success: true,
      items,
      appliedCouponCode: req.user.appliedCouponCode || null,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Replace/sync user's cart in MongoDB
 * @route   PUT /api/users/cart
 * @access  Private
 */
export const updateCart = async (req, res, next) => {
  try {
    const { items, appliedCouponCode } = req.body || {};

    if (Array.isArray(items)) {
      req.user.cart = items
        .filter((i) => i && i.productId)
        .map((i) => ({
          productId: String(i.productId),
          size: Number(i.size) || 100,
          quantity: Math.max(1, Number(i.quantity) || 1),
        }));
    }

    if (appliedCouponCode !== undefined) {
      req.user.appliedCouponCode = appliedCouponCode || null;
    }

    await req.user.save();
    const hydratedItems = await hydrateCartItems(req.user.cart);

    res.status(200).json({
      success: true,
      items: hydratedItems,
      appliedCouponCode: req.user.appliedCouponCode || null,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Merge guest localStorage cart into authenticated user's MongoDB cart
 * @route   POST /api/users/cart/merge
 * @access  Private
 */
export const mergeCart = async (req, res, next) => {
  try {
    const { items, appliedCouponCode } = req.body || {};

    if (Array.isArray(items) && items.length > 0) {
      const mergedMap = new Map();

      for (const existing of req.user.cart) {
        const key = `${existing.productId}-${existing.size}`;
        mergedMap.set(key, {
          productId: existing.productId,
          size: existing.size,
          quantity: existing.quantity,
        });
      }

      for (const guestItem of items) {
        if (!guestItem?.productId) continue;
        const size = Number(guestItem.size) || 100;
        const qty = Math.max(1, Number(guestItem.quantity) || 1);
        const key = `${guestItem.productId}-${size}`;

        if (mergedMap.has(key)) {
          mergedMap.get(key).quantity += qty;
        } else {
          mergedMap.set(key, {
            productId: String(guestItem.productId),
            size,
            quantity: qty,
          });
        }
      }

      req.user.cart = Array.from(mergedMap.values());
    }

    if (appliedCouponCode && !req.user.appliedCouponCode) {
      req.user.appliedCouponCode = appliedCouponCode;
    }

    await req.user.save();
    const hydratedItems = await hydrateCartItems(req.user.cart);

    res.status(200).json({
      success: true,
      items: hydratedItems,
      appliedCouponCode: req.user.appliedCouponCode || null,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Clear authenticated user's cart in MongoDB
 * @route   DELETE /api/users/cart
 * @access  Private
 */
export const clearCart = async (req, res, next) => {
  try {
    req.user.cart = [];
    req.user.appliedCouponCode = null;
    await req.user.save();

    res.status(200).json({
      success: true,
      items: [],
      appliedCouponCode: null,
    });
  } catch (error) {
    next(error);
  }
};
