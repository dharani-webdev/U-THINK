import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/authMiddleware.js';
import User, { computeProfileStrength } from '../models/User.js';
import { sendWhatsAppNotification } from '../services/whatsappService.js';

/**
 * @desc    Get full student profile for the authenticated user
 * @route   GET /api/profile
 * @access  Private
 */
export const getProfile = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const user = await User.findById(userId);
    if (!user) {
      res.status(404).json({ error: 'Profile not found.' });
      return;
    }

    // Recompute profileStrength dynamically on every fetch
    const aptitudeBonus = (req.query.aptitudeDone === 'true') ? 15 : 0;
    const strength = Math.min(computeProfileStrength(user.toObject()) + aptitudeBonus, 100);

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      dob: user.dob || null,
      gender: user.gender || '',
      state: user.state || '',
      district: user.district || '',
      city: user.city || '',
      classLevel: user.classLevel || '',
      qualification: user.qualification || '',
      board: user.board || '',
      stream: user.stream || '',
      subgroup: user.subgroup || '',
      targetExam: user.targetExam || '',
      careerGoal: user.careerGoal || '',
      degree: user.degree || '',
      specialization: user.specialization || '',
      marks: user.marks || null,
      languages: user.languages || [],
      interests: user.interests || [],
      photoURL: user.photoURL || '',
      bio: user.bio || '',
      streamPreference: user.streamPreference || '',
      profileStrength: strength,
      profileComplete: user.profileComplete,
      lastLogin: user.lastLogin,
      createdAt: (user as any).createdAt,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update student profile fields for the authenticated user
 * @route   PUT /api/profile
 * @access  Private
 */
export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const {
      name,
      dob,
      gender,
      state,
      district,
      city,
      classLevel,
      qualification,
      board,
      stream,
      subgroup,
      targetExam,
      careerGoal,
      degree,
      specialization,
      marks,
      languages,
      interests,
      bio,
      streamPreference,
      profileComplete,
    } = req.body;

    const updateFields: Record<string, any> = {};
    if (name !== undefined) updateFields.name = name;
    if (dob !== undefined) updateFields.dob = dob ? new Date(dob) : null;
    if (gender !== undefined) updateFields.gender = gender;
    if (state !== undefined) updateFields.state = state;
    if (district !== undefined) updateFields.district = district;
    if (city !== undefined) updateFields.city = city;
    if (classLevel !== undefined) updateFields.classLevel = classLevel;
    if (qualification !== undefined) updateFields.qualification = qualification;
    if (board !== undefined) updateFields.board = board;
    if (stream !== undefined) updateFields.stream = stream;
    if (subgroup !== undefined) updateFields.subgroup = subgroup;
    if (targetExam !== undefined) updateFields.targetExam = targetExam;
    if (careerGoal !== undefined) updateFields.careerGoal = careerGoal;
    if (degree !== undefined) updateFields.degree = degree;
    if (specialization !== undefined) updateFields.specialization = specialization;
    if (marks !== undefined) updateFields.marks = marks;
    if (languages !== undefined) updateFields.languages = Array.isArray(languages) ? languages : [languages];
    if (interests !== undefined) updateFields.interests = Array.isArray(interests) ? interests : [interests];
    if (bio !== undefined) updateFields.bio = bio;
    if (streamPreference !== undefined) updateFields.streamPreference = streamPreference;
    if (profileComplete !== undefined) updateFields.profileComplete = profileComplete;

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    // Recompute strength
    const strength = computeProfileStrength(user.toObject());
    // Save updated strength
    await User.findByIdAndUpdate(userId, { $set: { profileStrength: strength } });

    // Send WhatsApp Profile Saved / Updated Notification if phone number is present
    if (user.phoneNumber && user.phoneNumber.replace(/\D/g, '').length >= 7) {
      const completionText = profileComplete ? ' completed (100%)' : ' updated';
      sendWhatsAppNotification(
        user.phoneNumber,
        `✅ *U THINK Profile Updated*\n\nHello ${user.name}, your student profile has been successfully${completionText} in MongoDB!\n\nProfile Strength: *${strength}%*\nTarget Exam / Career: *${user.targetExam || user.careerGoal || 'Not specified'}*`
      ).catch(err => console.error('[WHATSAPP PROFILE UPDATE ERROR]', err));
    }

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      dob: user.dob || null,
      gender: user.gender || '',
      state: user.state || '',
      district: user.district || '',
      city: user.city || '',
      classLevel: user.classLevel || '',
      qualification: user.qualification || '',
      board: user.board || '',
      stream: user.stream || '',
      subgroup: user.subgroup || '',
      targetExam: user.targetExam || '',
      careerGoal: user.careerGoal || '',
      degree: user.degree || '',
      specialization: user.specialization || '',
      marks: user.marks || null,
      languages: user.languages || [],
      interests: user.interests || [],
      photoURL: user.photoURL || '',
      bio: user.bio || '',
      streamPreference: user.streamPreference || '',
      profileStrength: strength,
      profileComplete: user.profileComplete,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload/update profile photo (base64 string stored in MongoDB)
 * @route   POST /api/profile/photo
 * @access  Private
 */
export const uploadPhoto = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Not authenticated' });
      return;
    }

    const { photoURL } = req.body;
    if (!photoURL) {
      res.status(400).json({ error: 'photoURL (base64 string) is required.' });
      return;
    }

    // Validate it's a reasonable base64 image (starts with data:image/)
    if (!photoURL.startsWith('data:image/')) {
      res.status(400).json({ error: 'Invalid image format. Must be a base64 data URL.' });
      return;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { photoURL } },
      { new: true }
    );

    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    const strength = computeProfileStrength(user.toObject());
    await User.findByIdAndUpdate(userId, { $set: { profileStrength: strength } });

    res.json({
      photoURL: user.photoURL,
      profileStrength: strength,
    });
  } catch (error) {
    next(error);
  }
};
