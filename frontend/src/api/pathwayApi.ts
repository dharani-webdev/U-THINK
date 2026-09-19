import api from './axios';

export interface SavedPathway {
  _id?: string;
  userId: string;
  specId: string;
  specName: string;
  notes?: string;
  savedAt?: string;
}

export interface TrackedExam {
  _id?: string;
  userId: string;
  examId: string;
  examName: string;
  examDate?: string;
  status: 'upcoming' | 'preparing' | 'appeared' | 'completed';
}

export interface Reminder {
  _id?: string;
  userId: string;
  title: string;
  date: string;
  type: 'exam' | 'application' | 'result' | 'general';
  isDone: boolean;
}

// ─── Saved Pathways ─────────────────────────────────────────────
export const getSavedPathways = (): Promise<SavedPathway[]> =>
  api.get<SavedPathway[]>('/api/pathways').then((r) => r.data);

export const savePathway = (pathway: Omit<SavedPathway, '_id' | 'savedAt'>): Promise<SavedPathway> =>
  api.post<SavedPathway>('/api/pathways', pathway).then((r) => r.data);

export const deletePathway = (id: string): Promise<void> =>
  api.delete(`/api/pathways/${id}`).then(() => undefined);

// ─── Tracked Exams ───────────────────────────────────────────────
export const getTrackedExams = (): Promise<TrackedExam[]> =>
  api.get<TrackedExam[]>('/api/exams/tracked').then((r) => r.data);

export const trackExam = (exam: Omit<TrackedExam, '_id'>): Promise<TrackedExam> =>
  api.post<TrackedExam>('/api/exams/tracked', exam).then((r) => r.data);

export const updateTrackedExam = (id: string, updates: Partial<TrackedExam>): Promise<TrackedExam> =>
  api.patch<TrackedExam>(`/api/exams/tracked/${id}`, updates).then((r) => r.data);

export const deleteTrackedExam = (id: string): Promise<void> =>
  api.delete(`/api/exams/tracked/${id}`).then(() => undefined);

// ─── Reminders ───────────────────────────────────────────────────
export const getReminders = (): Promise<Reminder[]> =>
  api.get<Reminder[]>('/api/reminders').then((r) => r.data);

export const createReminder = (reminder: Omit<Reminder, '_id'>): Promise<Reminder> =>
  api.post<Reminder>('/api/reminders', reminder).then((r) => r.data);

export const updateReminder = (id: string, updates: Partial<Reminder>): Promise<Reminder> =>
  api.patch<Reminder>(`/api/reminders/${id}`, updates).then((r) => r.data);

export const deleteReminder = (id: string): Promise<void> =>
  api.delete(`/api/reminders/${id}`).then(() => undefined);
