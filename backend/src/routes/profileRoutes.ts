import { Router } from 'express';
import { getProfile, updateProfile, uploadPhoto } from '../controllers/profileController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// All profile routes require JWT authentication
router.use(protect);

// @route   GET /api/profile
// @desc    Get authenticated user's full student profile
router.get('/', getProfile);

// @route   PUT /api/profile
// @desc    Update student profile fields
router.put('/', updateProfile);

// @route   POST /api/profile/photo
// @desc    Upload/update profile photo (base64)
router.post('/photo', uploadPhoto);

export default router;
