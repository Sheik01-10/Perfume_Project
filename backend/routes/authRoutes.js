import express from 'express';
import {
  register,
  login,
  getMe,
  updatePassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import {
  validateRegisterInput,
  validateLoginInput,
} from '../middleware/validateMiddleware.js';

const router = express.Router();

router.post('/register', validateRegisterInput, register);
router.post('/login', validateLoginInput, login);
router.get('/me', protect, getMe);
router.put('/password', protect, updatePassword);

export default router;
