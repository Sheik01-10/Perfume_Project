const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Validates registration payload before hitting authController.register.
 */
export const validateRegisterInput = (req, res, next) => {
  const { name, email, password } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    res.status(400);
    return next(new Error('Full name must be at least 2 characters long.'));
  }

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    res.status(400);
    return next(new Error('Please provide a valid email address.'));
  }

  if (!password || typeof password !== 'string' || password.length < 6) {
    res.status(400);
    return next(new Error('Password must be at least 6 characters long.'));
  }

  next();
};

/**
 * Validates login payload before hitting authController.login.
 */
export const validateLoginInput = (req, res, next) => {
  const { email, password } = req.body || {};

  if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    res.status(400);
    return next(new Error('Please provide a valid email address.'));
  }

  if (!password || typeof password !== 'string') {
    res.status(400);
    return next(new Error('Password is required.'));
  }

  next();
};

/**
 * Validates order creation payload before hitting orderController.createOrder.
 */
export const validateOrderInput = (req, res, next) => {
  const { items, shippingAddress, paymentMethod } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400);
    return next(new Error('Your cart is empty. Add at least one perfume before placing an order.'));
  }

  if (!shippingAddress || typeof shippingAddress !== 'object') {
    res.status(400);
    return next(new Error('Shipping address details are required.'));
  }

  const { fullName, email, phone, street, city, pincode } = shippingAddress;

  if (!fullName?.trim() || !email?.trim() || !phone?.trim() || !street?.trim() || !city?.trim() || !pincode?.trim()) {
    res.status(400);
    return next(new Error('Please complete all required shipping address fields.'));
  }

  if (!EMAIL_REGEX.test(email.trim())) {
    res.status(400);
    return next(new Error('Please provide a valid shipping contact email address.'));
  }

  if (phone.trim().replace(/\D/g, '').length < 10) {
    res.status(400);
    return next(new Error('Please provide a valid 10-digit phone number.'));
  }

  if (pincode.trim().length < 6) {
    res.status(400);
    return next(new Error('Please provide a valid 6-digit pincode.'));
  }

  if (!['upi', 'card', 'cod'].includes(paymentMethod)) {
    res.status(400);
    return next(new Error('Please select a valid payment method (upi, card, or cod).'));
  }

  next();
};
