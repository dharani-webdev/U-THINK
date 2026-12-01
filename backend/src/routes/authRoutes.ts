import { Router } from 'express';
import {
  registerUser,
  loginUser,
  sendOtp,
  verifyOtp,
  getMe,
  forgotPassword,
  verifyResetOtp,
  resetPassword,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// @route   POST /api/auth/register
router.post('/register', registerUser);

// @route   POST /api/auth/login
router.post('/login', loginUser);

// @route   POST /api/auth/send-otp
router.post('/send-otp', sendOtp);

// @route   POST /api/auth/verify-otp
router.post('/verify-otp', verifyOtp);

// @route   POST /api/auth/forgot-password
router.post('/forgot-password', forgotPassword);

// @route   POST /api/auth/verify-reset-otp
router.post('/verify-reset-otp', verifyResetOtp);

// @route   POST /api/auth/reset-password
router.post('/reset-password', resetPassword);

// @route   GET /api/auth/me
router.get('/me', protect, getMe);

export default router;

