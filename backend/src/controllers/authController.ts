import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Otp from '../models/Otp.js';
import { AuthRequest } from '../middleware/authMiddleware.js';
import { sendSms, isTwilioConfigured } from '../services/smsService.js';
import {
  sendWhatsAppOtp,
  sendWhatsAppNotification,
  isWhatsAppConfigured,
  normalizeWhatsAppNumber
} from '../services/whatsappService.js';
import { sendPasswordResetEmail, isEmailConfigured } from '../services/emailService.js';

const JWT_SECRET = process.env.JWT_SECRET || 'uthink_jwt_secret_key_2026_super_secure';

// Temporary memory store for OTPs sent for uncreated/unregistered phone numbers
const otpMemoryStore = new Map<string, { otp: string; expiresAt: number }>();

/**
 * Generate JWT Token helper
 */
const generateToken = (id: string, email: string, name: string): string => {
  return jwt.sign({ id, email, name }, JWT_SECRET, {
    expiresIn: '7d',
  });
};

/**
 * Helper to build user payload response
 */
const buildUserPayload = (user: any) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phoneNumber: user.phoneNumber || '',
  phoneVerified: user.phoneVerified ?? false,
  photoURL: user.photoURL || '',
  bio: user.bio || '',
  streamPreference: user.streamPreference || '',
  profileComplete: user.profileComplete ?? false,
});

/**
 * @desc    Register new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, password, phoneNumber, phoneVerified } = req.body;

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
      phoneNumber: phoneNumber ? phoneNumber.trim() : '',
      phoneVerified: Boolean(phoneVerified),
      lastLogin: new Date(),
    });

    const token = generateToken(user._id.toString(), user.email, user.name);

    res.status(201).json({
      token,
      user: buildUserPayload(user),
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
    const { email, password, directLogin } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: 'Email and password are required.' });
      return;
    }

    // Check for user by email or phone number
    const user = await User.findOne({
      $or: [
        { email: email.toLowerCase() },
        { phoneNumber: email.trim() }
      ]
    });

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
      user: buildUserPayload(user),
      message: 'Logged in successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Send OTP to phone number via WhatsApp Cloud API & SMS
 * @route   POST /api/auth/send-otp
 * @access  Public
 */
export const sendOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber || phoneNumber.trim().length < 7) {
      res.status(400).json({ error: 'A valid phone number is required.' });
      return;
    }

    // Normalize phone number (e.g. +9107483809306 -> +917483809306)
    let cleanPhone = phoneNumber.trim();
    if (cleanPhone.startsWith('+910')) {
      cleanPhone = '+91' + cleanPhone.slice(4);
    }
    const phone = cleanPhone;

    // Remove any previous active OTPs for this phone number
    await Otp.deleteMany({ phone });

    // 1. Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // 2. Store in MongoDB
    await Otp.create({
      phone,
      otp,
      expiresAt: new Date(Date.now() + 5 * 60 * 1000)
    });

    // Also update User document in MongoDB if user exists
    let user = await User.findOne({ phoneNumber: phone });
    if (user) {
      user.otpCode = otp;
      user.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);
      await user.save();
    }

    // Cache in memory store
    otpMemoryStore.set(phone, { otp, expiresAt: Date.now() + 5 * 60 * 1000 });

    // 3. Generate direct WhatsApp URL (Zero-API required)
    const waText = `*U THINK Verification Code*\n\nYour 6-digit OTP code is: *${otp}*\n\nValid for 5 minutes. Enter this code on U-THINK to verify your student profile.\n\n🌐 https://uthink.app`;
    const cleanDigits = phone.replace(/\D/g, '');
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(waText)}`;
    const directChatUrl = `https://api.whatsapp.com/send?phone=${cleanDigits}&text=${encodeURIComponent(waText)}`;

    // Try API if credentials exist, otherwise log Zero-API URL
    let waSent = false;
    if (isWhatsAppConfigured()) {
      waSent = await sendWhatsAppOtp(phone, otp);
    }
    
    console.log(`[MONGODB OTP CREATED] Phone: ${phone} | OTP: ${otp} | WA Link: ${whatsappUrl}`);

    res.json({
      success: true,
      otp,
      whatsappUrl,
      directChatUrl,
      message: `OTP generated for ${phone}. Tap "Open in WhatsApp" or enter the 6-digit code below.`,
      demoOtp: otp,
      whatsappSent: waSent,
      expiresInSeconds: 300,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify OTP code, update/save profile in MongoDB & send WhatsApp notification
 * @route   POST /api/auth/verify-otp
 * @access  Public
 */
export const verifyOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { phoneNumber, otp, name, email, password, firebaseVerified, firebaseUid } = req.body;

    if (!phoneNumber) {
      res.status(400).json({ error: 'Phone number is required.' });
      return;
    }

    let cleanPhone = phoneNumber.trim();
    if (cleanPhone.startsWith('+910')) {
      cleanPhone = '+91' + cleanPhone.slice(4);
    }
    const phone = cleanPhone;

    if (!firebaseVerified) {
      if (!otp) {
        res.status(400).json({ error: 'Phone number and 6-digit OTP are required.' });
        return;
      }
      const cleanOtp = otp.trim();

      // Find OTP record in MongoDB
      const record = await Otp.findOne({ phone, otp: cleanOtp });

      if (!record || record.expiresAt < new Date()) {
        // Check fallback stores if needed
        const memData = otpMemoryStore.get(phone);
        const dbUser = await User.findOne({ phoneNumber: phone });
        const isFallbackValid =
          (memData && memData.otp === cleanOtp && memData.expiresAt > Date.now()) ||
          (dbUser && dbUser.otpCode === cleanOtp && dbUser.otpExpiresAt && new Date(dbUser.otpExpiresAt).getTime() > Date.now());

        if (!isFallbackValid) {
          res.status(400).json({ message: 'Invalid OTP', error: 'Invalid or expired OTP code.' });
          return;
        }
      } else {
        // Clean up verified OTP record from MongoDB
        await Otp.deleteOne({ _id: record._id });
      }
    }

    // OTP verified — clean up memory store
    otpMemoryStore.delete(phone);

    // Find user by phone number in MongoDB
    let user = await User.findOne({ phoneNumber: cleanPhone });

    if (!user && email) {
      user = await User.findOne({ email: email.toLowerCase() });
    }

    if (user) {
      // User exists in MongoDB — verify phone and log in
      user.phoneVerified = true;
      user.phoneNumber = cleanPhone;
      user.otpCode = '';
      user.otpExpiresAt = null;
      user.lastLogin = new Date();
      await user.save();

      // Send WhatsApp login / welcome notification asynchronously
      sendWhatsAppNotification(
        cleanPhone,
        `👋 *Hello ${user.name}!* \n\nYou have successfully signed in to *U THINK*. Your profile is active and synced with MongoDB.`
      ).catch(err => console.error('[WHATSAPP NOTIFY ERROR]', err));

      const token = generateToken(user._id.toString(), user.email, user.name);

      res.json({
        token,
        user: buildUserPayload(user),
        message: 'Phone verified and authenticated successfully with MongoDB.',
      });
      return;
    }

    // If no user exists and signup details (name, email, password) are provided
    if (name && email && password) {
      // Check if email already used in MongoDB
      const existingEmail = await User.findOne({ email: email.toLowerCase() });
      if (existingEmail) {
        existingEmail.phoneNumber = cleanPhone;
        existingEmail.phoneVerified = true;
        existingEmail.lastLogin = new Date();
        await existingEmail.save();

        // Send WhatsApp notification
        sendWhatsAppNotification(
          cleanPhone,
          `🎉 *Welcome to U THINK, ${existingEmail.name}!* \n\nYour account has been successfully linked and verified with MongoDB.`
        ).catch(err => console.error('[WHATSAPP NOTIFY ERROR]', err));

        const token = generateToken(existingEmail._id.toString(), existingEmail.email, existingEmail.name);

        res.json({
          token,
          user: buildUserPayload(existingEmail),
          message: 'Account linked and verified successfully in MongoDB.',
        });
        return;
      }

      user = await User.create({
        name,
        email: email.toLowerCase(),
        password,
        phoneNumber: cleanPhone,
        phoneVerified: true,
        lastLogin: new Date(),
      });

      // Send WhatsApp Welcome notification
      sendWhatsAppNotification(
        cleanPhone,
        `🎉 *Welcome to U THINK, ${user.name}!* \n\nYour student profile has been created and verified. Discover personalized career roadmaps and college guidance today!`
      ).catch(err => console.error('[WHATSAPP NOTIFY ERROR]', err));

      const token = generateToken(user._id.toString(), user.email, user.name);

      res.status(201).json({
        token,
        user: buildUserPayload(user),
        message: 'Account created and phone verified successfully in MongoDB.',
      });
      return;
    }

    // If verified via phone OTP directly without existing account, create a MongoDB profile
    const fallbackEmail = `user_${cleanPhone.replace(/\D/g, '')}@uthink.app`;
    const generatedPassword = `Uthink#${Math.random().toString(36).substring(2, 10)}`;

    user = await User.create({
      name: name?.trim() || `Student ${cleanPhone.slice(-4)}`,
      email: fallbackEmail,
      password: generatedPassword,
      phoneNumber: cleanPhone,
      phoneVerified: true,
      lastLogin: new Date(),
    });

    // Send WhatsApp notification
    sendWhatsAppNotification(
      cleanPhone,
      `🎉 *Welcome to U THINK!* \n\nYour mobile profile is now verified and active. You can complete your student details in the profile settings anytime.`
    ).catch(err => console.error('[WHATSAPP NOTIFY ERROR]', err));

    const token = generateToken(user._id.toString(), user.email, user.name);

    res.status(201).json({
      token,
      user: buildUserPayload(user),
      message: 'Logged in successfully with MongoDB user profile.',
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

    res.json(buildUserPayload(user));
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Request password reset OTP via email or phone
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { emailOrPhone } = req.body;
    if (!emailOrPhone || !emailOrPhone.trim()) {
      res.status(400).json({ error: 'Please enter your registered email address or phone number.' });
      return;
    }

    const query = emailOrPhone.trim();
    const cleanDigits = query.replace(/\D/g, '');

    const user = await User.findOne({
      $or: [
        { email: query.toLowerCase() },
        { phoneNumber: query },
        ...(cleanDigits.length >= 7 ? [{ phoneNumber: { $regex: cleanDigits.slice(-10) } }] : []),
      ],
    });

    if (!user) {
      res.status(404).json({ error: 'No student account found with this email or mobile number.' });
      return;
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.otpCode = otp;
    user.otpExpiresAt = expiresAt;
    await user.save();

    // Also update Otp collection if user has phone
    if (user.phoneNumber) {
      await Otp.deleteMany({ phone: user.phoneNumber });
      await Otp.create({
        phone: user.phoneNumber,
        otp,
        expiresAt,
      });
    }

    // Cache in memory store
    otpMemoryStore.set(user.email.toLowerCase(), { otp, expiresAt: expiresAt.getTime() });
    if (user.phoneNumber) {
      otpMemoryStore.set(user.phoneNumber, { otp, expiresAt: expiresAt.getTime() });
    }

    let whatsappUrl = '';
    let directChatUrl = '';
    let waSent = false;

    if (user.phoneNumber) {
      const waText = `*U THINK Password Reset*\n\nYour 6-digit verification code is: *${otp}*\n\nValid for 10 minutes. Enter this code to reset your U THINK account password.\n\n🌐 https://uthink.app`;
      const cleanPhoneDigits = user.phoneNumber.replace(/\D/g, '');
      whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(waText)}`;
      directChatUrl = `https://api.whatsapp.com/send?phone=${cleanPhoneDigits}&text=${encodeURIComponent(waText)}`;

      if (isWhatsAppConfigured()) {
        waSent = await sendWhatsAppOtp(user.phoneNumber, otp);
      }
      sendSms(user.phoneNumber, `Your U THINK password reset code is ${otp}. Valid for 10 mins.`, otp).catch(() => {});
    }

    // Send Real-Time Password Reset OTP Email
    let emailSent = false;
    if (user.email) {
      if (!isEmailConfigured()) {
        res.status(503).json({
          error:
            'Email delivery is not configured. Please add your EMAIL_USER and EMAIL_PASS (Gmail 16-character App Password) to backend/.env to receive verification codes.',
          emailConfigured: false,
        });
        return;
      }

      const emailResult = await sendPasswordResetEmail(user.email, user.name, otp);
      if (!emailResult.success) {
        res.status(500).json({
          error: `Failed to deliver verification code to ${user.email}: ${emailResult.error || 'SMTP delivery failed'}. Please check your EMAIL_USER and EMAIL_PASS.`,
          emailConfigured: true,
          emailSent: false,
        });
        return;
      }
      emailSent = true;
    }

    console.log(`[REAL-TIME OTP SENT] Account: ${user.email} (${user.phoneNumber || 'no phone'}) | Email Delivered: ${emailSent}`);

    res.json({
      success: true,
      message: `A 6-digit verification code has been sent directly to ${user.email}. Please check your inbox and spam folder.`,
      email: user.email,
      emailSent: true,
      emailConfigured: true,
      phoneNumber: user.phoneNumber ? user.phoneNumber.replace(/(\d{2})\d+(\d{2})/, '$1******$2') : undefined,
      whatsappUrl: whatsappUrl || undefined,
      directChatUrl: directChatUrl || undefined,
      expiresInSeconds: 600,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Verify OTP for password reset
 * @route   POST /api/auth/verify-reset-otp
 * @access  Public
 */
export const verifyResetOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { emailOrPhone, otp } = req.body;
    if (!emailOrPhone || !otp) {
      res.status(400).json({ error: 'Email/phone and 6-digit OTP code are required.' });
      return;
    }

    const query = emailOrPhone.trim();
    const cleanDigits = query.replace(/\D/g, '');
    const cleanOtp = otp.trim();

    const user = await User.findOne({
      $or: [
        { email: query.toLowerCase() },
        { phoneNumber: query },
        ...(cleanDigits.length >= 7 ? [{ phoneNumber: { $regex: cleanDigits.slice(-10) } }] : []),
      ],
    });

    if (!user) {
      res.status(404).json({ error: 'Student account not found.' });
      return;
    }

    const isCodeValid =
      user.otpCode === cleanOtp &&
      user.otpExpiresAt &&
      new Date(user.otpExpiresAt).getTime() > Date.now();

    const memData =
      otpMemoryStore.get(user.email.toLowerCase()) ||
      (user.phoneNumber ? otpMemoryStore.get(user.phoneNumber) : null);
    const isMemValid = memData && memData.otp === cleanOtp && memData.expiresAt > Date.now();

    if (!isCodeValid && !isMemValid) {
      res.status(400).json({ error: 'Invalid or expired OTP code. Please check or request a new code.' });
      return;
    }

    res.json({
      success: true,
      message: 'OTP verified successfully. You can now set a new password.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Set new password after OTP verification
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
export const resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { emailOrPhone, otp, newPassword } = req.body;
    if (!emailOrPhone || !otp || !newPassword) {
      res.status(400).json({ error: 'Email/phone, OTP, and new password are required.' });
      return;
    }

    if (newPassword.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters long.' });
      return;
    }

    const query = emailOrPhone.trim();
    const cleanDigits = query.replace(/\D/g, '');
    const cleanOtp = otp.trim();

    const user = await User.findOne({
      $or: [
        { email: query.toLowerCase() },
        { phoneNumber: query },
        ...(cleanDigits.length >= 7 ? [{ phoneNumber: { $regex: cleanDigits.slice(-10) } }] : []),
      ],
    });

    if (!user) {
      res.status(404).json({ error: 'Student account not found.' });
      return;
    }

    const isCodeValid =
      user.otpCode === cleanOtp &&
      user.otpExpiresAt &&
      new Date(user.otpExpiresAt).getTime() > Date.now();

    const memData =
      otpMemoryStore.get(user.email.toLowerCase()) ||
      (user.phoneNumber ? otpMemoryStore.get(user.phoneNumber) : null);
    const isMemValid = memData && memData.otp === cleanOtp && memData.expiresAt > Date.now();

    if (!isCodeValid && !isMemValid) {
      res.status(400).json({ error: 'Invalid or expired OTP code. Please request a new code.' });
      return;
    }

    // Set new password (bcrypt pre-save hook will hash it)
    user.password = newPassword;
    user.otpCode = '';
    user.otpExpiresAt = null;
    user.lastLogin = new Date();
    await user.save();

    // Clean up memory and db OTP stores
    otpMemoryStore.delete(user.email.toLowerCase());
    if (user.phoneNumber) {
      otpMemoryStore.delete(user.phoneNumber);
      await Otp.deleteMany({ phone: user.phoneNumber });
    }

    const token = generateToken(user._id.toString(), user.email, user.name);

    res.json({
      success: true,
      token,
      user: buildUserPayload(user),
      message: 'Password reset successfully! Welcome back to U THINK.',
    });
  } catch (error) {
    next(error);
  }
};

