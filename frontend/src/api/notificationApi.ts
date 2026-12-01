import api from './axios';

export interface EligibilityCriterion {
  parameter: 'QUALIFICATION' | 'DEGREE_STREAM' | 'SKILLS' | 'LOCATION' | 'AGE' | 'TARGET_GOAL';
  name: string;
  isEligible: boolean;
  userValue: string;
  requiredValue: string;
  note?: string;
}

export interface NotificationItem {
  _id: string;
  title: string;
  organization: string;
  type: 'GOVT_JOB' | 'PRIVATE_JOB' | 'COMPETITIVE_EXAM' | 'SCHOLARSHIP' | 'INTERNSHIP';
  qualification: string[];
  level?: string[];
  degree: string[];
  branch: string[];
  stream: string[];
  specialization?: string[];
  ageLimit?: {
    minAge?: number;
    maxAge?: number;
    description?: string;
  };
  location: string;
  requiredSkills?: string[];
  examType?: string;
  vacancies?: string | number;
  salary?: string;
  applicationStart?: string;
  applicationLastDate: string;
  lastDate?: string;
  examDate?: string | null;
  eligibility: string;
  applicationFee?: string;
  officialLink: string;
  source: string;
  publishedDate: string;
  status: 'OPEN' | 'CLOSING_SOON' | 'UPCOMING' | 'CLOSED';
  isVerified: boolean;
  category: string;
  daysLeft: number;
  isMatch?: boolean;
  matchScore: number;
  matchGrade?: 'DIRECT_MATCH' | 'HIGH_MATCH' | 'ELIGIBLE' | 'PARTIAL' | 'NOT_ELIGIBLE';
  matchReason: string;
  isHighlyRecommended: boolean;
  eligibilityBreakdown?: EligibilityCriterion[];
  matchedSkills?: string[];
}

export interface NotificationStats {
  total: number;
  govtJobs: number;
  privateJobs: number;
  exams: number;
  closingSoon: number;
  matchedForYou?: number;
}

export interface NotificationsResponse {
  success: boolean;
  count: number;
  stats: NotificationStats;
  userPersonalized: boolean;
  notifications: NotificationItem[];
}

export interface NotificationFilterParams {
  type?: string;
  location?: string;
  qualification?: string;
  search?: string;
  status?: string;
  closingSoonOnly?: boolean;
}

/**
 * Fetch notifications from U-THINK backend with AI profile personalization
 */
export const getNotifications = (params?: NotificationFilterParams): Promise<NotificationsResponse> => {
  return api.get<NotificationsResponse>('/api/notifications', { params }).then(r => r.data);
};

/**
 * Fetch notification statistics
 */
export const getNotificationStats = (): Promise<NotificationStats> => {
  return api.get<NotificationStats>('/api/notifications/stats').then(r => r.data);
};

/**
 * Trigger manual sync with official sources
 */
export const syncNotifications = (): Promise<{ success: boolean; message: string }> => {
  return api.post<{ success: boolean; message: string }>('/api/notifications/sync').then(r => r.data);
};
