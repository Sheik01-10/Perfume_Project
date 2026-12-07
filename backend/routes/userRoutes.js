import express from 'express';
import {
  getUserProfile,
  updateUserProfile,
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
  getWishlist,
  toggleWishlist,
  removeFromWishlist,
  mergeWishlist,
  getCart,
  updateCart,
  mergeCart,
  clearCart,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// All user profile, address, wishlist, and cart routes require authentication
router.use(protect);

router.route('/profile').get(getUserProfile).put(updateUserProfile);

router.route('/addresses').get(getAddresses).post(addAddress);
router.route('/addresses/:addressId').put(updateAddress).delete(deleteAddress);

router.get('/wishlist', getWishlist);
router.post('/wishlist/toggle', toggleWishlist);
router.post('/wishlist/merge', mergeWishlist);
router.delete('/wishlist/:productId', removeFromWishlist);

router.route('/cart').get(getCart).put(updateCart).delete(clearCart);
router.post('/cart/merge', mergeCart);

export default router;
