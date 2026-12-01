import { Request, Response, NextFunction } from 'express';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import { AuthRequest } from '../middleware/authMiddleware.js';
import {
  computeProfileMatchScore,
  computeNotificationStatus,
  syncVerifiedNotifications,
} from '../services/notificationService.js';

/**
 * @desc    Get real-time job & exam notifications (with AI profile personalization)
 * @route   GET /api/notifications
 * @access  Public (Personalized if Authenticated)
 */
export const getNotifications = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { type, location, qualification, search, status, closingSoonOnly } = req.query;

    // Build DB Query Filter
    const filter: Record<string, any> = {};

    if (type && type !== 'ALL') {
      filter.type = type;
    }

    if (status && status !== 'ALL') {
      filter.status = status;
    }

    if (closingSoonOnly === 'true') {
      filter.status = 'CLOSING_SOON';
    }

    if (location && location !== 'ALL') {
      filter.location = { $regex: location as string, $options: 'i' };
    }

    if (qualification && qualification !== 'ALL') {
      filter.qualification = { $in: [new RegExp(qualification as string, 'i')] };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search as string, $options: 'i' } },
        { organization: { $regex: search as string, $options: 'i' } },
        { eligibility: { $regex: search as string, $options: 'i' } },
        { category: { $regex: search as string, $options: 'i' } },
      ];
    }

    // If notifications collection is empty, trigger initial sync
    const count = await Notification.countDocuments();
    if (count === 0) {
      await syncVerifiedNotifications();
    }

    // Fetch user profile if logged in for personalization
    let userProfile: any = null;
    if (req.user?.id) {
      userProfile = await User.findById(req.user.id).lean();
    }

    // Fetch all notifications from MongoDB to compute global statistics
    const allDocs = await Notification.find().lean();
    const now = Date.now();

    const allEnriched = allDocs.map((notif: any) => {
      const lastDate = new Date(notif.applicationLastDate).getTime();
      const daysLeft = Math.max(0, Math.ceil((lastDate - now) / (1000 * 60 * 60 * 24)));
      const liveStatus = computeNotificationStatus(notif.applicationLastDate, notif.applicationStart);
      const match = computeProfileMatchScore(notif, userProfile);

      return {
        ...notif,
        status: liveStatus,
        daysLeft,
        isMatch: match.isMatch,
        matchScore: match.matchScore,
        matchGrade: match.matchGrade,
        matchReason: match.matchReason,
        isHighlyRecommended: match.isHighlyRecommended,
        eligibilityBreakdown: match.eligibilityBreakdown,
        matchedSkills: match.matchedSkills,
      };
    });

    // Compute live global category statistics across ALL notifications
    const stats = {
      total: allEnriched.length,
      govtJobs: allEnriched.filter(n => n.type === 'GOVT_JOB').length,
      privateJobs: allEnriched.filter(n => n.type === 'PRIVATE_JOB').length,
      exams: allEnriched.filter(n => n.type === 'COMPETITIVE_EXAM').length,
      closingSoon: allEnriched.filter(n => n.daysLeft <= 7 && n.status !== 'CLOSED').length,
      matchedForYou: allEnriched.filter(n => n.matchScore >= 60 || n.isHighlyRecommended).length,
    };

    // Now filter allEnriched according to request query parameters
    let filtered = allEnriched;

    if (type && type !== 'ALL') {
      filtered = filtered.filter(n => n.type === type);
    }

    if (status && status !== 'ALL') {
      filtered = filtered.filter(n => n.status === status);
    }

    if (closingSoonOnly === 'true') {
      filtered = filtered.filter(n => n.daysLeft <= 7 && n.status !== 'CLOSED');
    }

    if (location && location !== 'ALL') {
      const locLower = (location as string).toLowerCase();
      filtered = filtered.filter(n => (n.location || '').toLowerCase().includes(locLower));
    }

    if (qualification && qualification !== 'ALL') {
      const qualLower = (qualification as string).toLowerCase();
      filtered = filtered.filter(n =>
        (n.qualification || []).some((q: string) => q.toLowerCase().includes(qualLower))
      );
    }

    if (search) {
      const sLower = (search as string).toLowerCase();
      filtered = filtered.filter(n =>
        (n.title || '').toLowerCase().includes(sLower) ||
        (n.organization || '').toLowerCase().includes(sLower) ||
        (n.eligibility || '').toLowerCase().includes(sLower) ||
        (n.category || '').toLowerCase().includes(sLower)
      );
    }

    // Sort by:
    // 1. Highly recommended / Match score descending
    // 2. Urgent deadlines (daysLeft ascending)
    filtered.sort((a, b) => {
      if (b.matchScore !== a.matchScore) {
        return b.matchScore - a.matchScore;
      }
      return a.daysLeft - b.daysLeft;
    });

    res.json({
      success: true,
      count: filtered.length,
      stats,
      userPersonalized: Boolean(userProfile),
      notifications: filtered,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get notification stats & metrics
 * @route   GET /api/notifications/stats
 * @access  Public
 */
export const getNotificationStats = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const count = await Notification.countDocuments();
    if (count === 0) {
      await syncVerifiedNotifications();
    }

    let userProfile: any = null;
    if (req.user?.id) {
      userProfile = await User.findById(req.user.id).lean();
    }

    const all = await Notification.find().lean();
    const now = Date.now();

    const allEnriched = all.map((notif: any) => {
      const lastDate = new Date(notif.applicationLastDate).getTime();
      const daysLeft = Math.max(0, Math.ceil((lastDate - now) / (1000 * 60 * 60 * 24)));
      const liveStatus = computeNotificationStatus(notif.applicationLastDate, notif.applicationStart);
      const match = computeProfileMatchScore(notif, userProfile);
      return {
        ...notif,
        daysLeft,
        status: liveStatus,
        matchScore: match.matchScore,
        isHighlyRecommended: match.isHighlyRecommended,
      };
    });

    const stats = {
      total: allEnriched.length,
      govtJobs: allEnriched.filter(n => n.type === 'GOVT_JOB').length,
      privateJobs: allEnriched.filter(n => n.type === 'PRIVATE_JOB').length,
      exams: allEnriched.filter(n => n.type === 'COMPETITIVE_EXAM').length,
      closingSoon: allEnriched.filter(n => n.daysLeft <= 7 && n.status !== 'CLOSED').length,
      matchedForYou: allEnriched.filter(n => n.matchScore >= 60 || n.isHighlyRecommended).length,
    };

    res.json(stats);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Manually sync/refresh verified notifications
 * @route   POST /api/notifications/sync
 * @access  Public
 */
export const triggerSync = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const count = await syncVerifiedNotifications();
    res.json({ success: true, message: `Synced ${count} verified notifications with MongoDB.` });
  } catch (error) {
    next(error);
  }
};
