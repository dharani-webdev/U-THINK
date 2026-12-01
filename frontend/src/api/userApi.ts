import api from './axios';

export interface UserSyncPayload {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL?: string | null;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  phoneVerified?: boolean;
  dob?: string | null;
  gender?: string;
  state?: string;
  district?: string;
  city?: string;
  classLevel?: string;
  qualification?: string;
  board?: string;
  stream?: string;
  subgroup?: string;
  targetExam?: string;
  careerGoal?: string;
  degree?: string;
  specialization?: string;
  marks?: number;
  languages?: string[];
  interests?: string[];
  photoURL?: string;
  bio?: string;
  streamPreference?: string;
  profileStrength: number;
  profileComplete: boolean;
  lastLogin?: string;
  createdAt?: string;
}

export interface ProfileUpdatePayload {
  name?: string;
  dob?: string | null;
  gender?: string;
  state?: string;
  district?: string;
  city?: string;
  classLevel?: string;
  qualification?: string;
  board?: string;
  stream?: string;
  subgroup?: string;
  targetExam?: string;
  careerGoal?: string;
  degree?: string;
  specialization?: string;
  marks?: number;
  languages?: string[];
  interests?: string[];
  bio?: string;
  streamPreference?: string;
  profileComplete?: boolean;
}

/** Fetch the authenticated user's full student profile */
export const getProfile = (aptitudeDone?: boolean): Promise<UserProfile> =>
  api
    .get<UserProfile>('/api/profile', { params: aptitudeDone ? { aptitudeDone: 'true' } : {} })
    .then((r) => r.data);

/** Update student profile fields */
export const updateProfile = (payload: ProfileUpdatePayload): Promise<UserProfile> =>
  api.put<UserProfile>('/api/profile', payload).then((r) => r.data);

/** Upload/update profile photo (base64 data URL) */
export const uploadProfilePhoto = (photoURL: string): Promise<{ photoURL: string; profileStrength: number }> =>
  api.post('/api/profile/photo', { photoURL }).then((r) => r.data);

// ── Legacy Firebase-sync helpers (kept for backward compat) ────────────

export const syncUser = (payload: UserSyncPayload): Promise<any> =>
  api.post('/api/users/sync', payload).then((r) => r.data);

export const getUserProfile = (uid: string): Promise<any> =>
  api.get(`/api/users/${uid}`).then((r) => r.data);

export const updateUserProfile = (
  uid: string,
  updates: Partial<Pick<any, 'bio' | 'displayName' | 'photoURL' | 'streamPreference'>>
): Promise<any> =>
  api.patch(`/api/users/${uid}`, updates).then((r) => r.data);
