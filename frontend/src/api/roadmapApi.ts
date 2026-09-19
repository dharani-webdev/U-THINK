import api from './axios';

// ─── Types ──────────────────────────────────────────────────────────

export interface RoadmapStage {
  stage: number;
  title: string;
  duration: string;
  phase: 'CURRENT' | 'EXAM_PREP' | 'DEGREE' | 'SKILLS' | 'CAREER' | 'GROWTH';
  description: string;
  keyActions: string[];
  resources: string[];
  milestoneIcon: string;
  color: 'blue' | 'indigo' | 'violet' | 'emerald' | 'amber' | 'rose';
}

export interface RoadmapData {
  exists?: boolean;
  roadmap: RoadmapStage[];
  classLevel?: string;
  stream?: string;
  context?: {
    level: string;
    stream: string;
    branch: { degree: string; specialization: string; field: string };
  };
  aiSuggestedExam: string;
  selectedExam: string;
  aiSuggestedDegree: string;
  selectedDegree: string;
  jobs: string[];
  pgOptions: string[];
  phdOptions: string[];
  roadmapVersion: number;
  generatedAt?: string;
}

export interface EditResult {
  selectedExam: string;
  selectedDegree: string;
  jobs: string[];
  pgOptions: string[];
  phdOptions: string[];
}

export interface AssessmentQuestion {
  id: string;
  question: string;
  options: string[];
}

// ─── API calls ──────────────────────────────────────────────────────

/** Fetch the user's saved roadmap */
export const getRoadmap = (): Promise<RoadmapData> =>
  api.get<RoadmapData>('/api/roadmap').then(r => r.data);

/** Generate a level-specific assessment quiz */
export const generateRoadmapAssessment = (): Promise<{ questions: AssessmentQuestion[] }> =>
  api.post<{ questions: AssessmentQuestion[] }>('/api/roadmap/assessment/generate', {}, { timeout: 60000 }).then(r => r.data);

/** Generate a new roadmap via the AI Career Engine */
export const generateRoadmap = (overrides?: {
  selectedExam?: string;
  selectedDegree?: string;
  assessmentAnswers?: Record<string, string>;
}): Promise<RoadmapData> =>
  api.post<RoadmapData>('/api/roadmap', {
    ...overrides,
    aptitudeResult: (() => {
      try {
        const stored = localStorage.getItem('aptitude_test_result');
        return stored ? JSON.parse(stored) : undefined;
      } catch { return undefined; }
    })(),
  }, { timeout: 90000 }).then(r => r.data);

/** User Edit Engine — update choices and regenerate downstream */
export const editRoadmap = (edits: {
  selectedExam?: string;
  selectedDegree?: string;
  selectedSpecialization?: string;
}): Promise<EditResult> =>
  api.put<EditResult>('/api/roadmap/edit', edits).then(r => r.data);
