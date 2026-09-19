import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { AuthRequest } from '../middleware/authMiddleware.js';

const JWT_SECRET = process.env.JWT_SECRET || 'uthink_jwt_secret_key_2026_super_secure';

/**
 * Generate JWT Token helper
 */
const generateToken = (id: string, email: string, name: string): string => {
  return jwt.sign({ id, email, name }, JWT_SECRET, {
    expiresIn: '7d',
  });
};

/**
 * @desc    Register new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ error: 'Name, email, and password are required.' });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }

    // Check if user already exists
    const userExists = await User.findOne({ email: email.toLowerCase() });

    if (userExists) {
      res.status(400).json({ error: 'An account with this email already exists.' });
      return;
    }

    // Create user (password will be hashed via pre-save hook in User model)
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      lastLogin: new Date(),
    });

    const token = generateToken(user._id.toString(), user.email, user.name);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        photoURL: user.photoURL || '',
        bio: user.bio || '',
        streamPreference: user.streamPreference || '',
        profileComplete: user.profileComplete ?? false,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    // Check for user
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      res.status(400).json({ error: 'Invalid email or password.' });
      return;
    }

    // Check password
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      res.status(400).json({ error: 'Invalid email or password.' });
      return;
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id.toString(), user.email, user.name);

    res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        photoURL: user.photoURL || '',
        bio: user.bio || '',
        streamPreference: user.streamPreference || '',
        profileComplete: user.profileComplete ?? false,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get logged in user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const user = await User.findById(userId);

    if (!user) {
      res.status(404).json({ error: 'User profile not found.' });
      return;
    }

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      photoURL: user.photoURL || '',
      bio: user.bio || '',
      streamPreference: user.streamPreference || '',
      profileComplete: user.profileComplete ?? false,
    });
  } catch (error) {
    next(error);
  }
};
