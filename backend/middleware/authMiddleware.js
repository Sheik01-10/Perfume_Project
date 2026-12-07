import jwt from 'jsonwebtoken';
import User from '../models/User.js';

/**
 * Middleware that protects private routes by verifying the Bearer JWT token
 * and attaching the corresponding MongoDB user document to req.user.
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401);
      return next(new Error('Authentication required. Please log in to continue.'));
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      res.status(401);
      return next(new Error('Authentication token missing. Please log in again.'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      res.status(401);
      return next(new Error('User account associated with this token no longer exists.'));
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401);
    if (error.name === 'TokenExpiredError') {
      return next(new Error('Your session has expired. Please log in again.'));
    }
    return next(new Error('Invalid authentication token. Please log in again.'));
  }
};
