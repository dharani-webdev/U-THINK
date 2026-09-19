import { useState, useEffect } from 'react';

// Global list of active setters to sync state across different instances of this hook
const subscribers = new Set<(state: string[]) => void>();

// Read initial state once from localStorage
const getStoredExams = (): string[] => {
  try {
    const stored = localStorage.getItem('tracked_exams');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

let globalTrackedExams = getStoredExams();

export function useTrackedExams() {
  const [trackedExams, setTrackedExams] = useState<string[]>(globalTrackedExams);

  useEffect(() => {
    subscribers.add(setTrackedExams);
    // Sync local hook state if the global value changed in other component before mount
    if (trackedExams !== globalTrackedExams) {
      setTrackedExams(globalTrackedExams);
    }
    return () => {
      subscribers.delete(setTrackedExams);
    };
  }, []);

  const toggleTrackedExam = (examId: string) => {
    const next = globalTrackedExams.includes(examId)
      ? globalTrackedExams.filter(id => id !== examId)
      : [...globalTrackedExams, examId];
    
    globalTrackedExams = next;
    try {
      localStorage.setItem('tracked_exams', JSON.stringify(next));
    } catch {}

    // Synchronously notify all other active instances of this hook
    subscribers.forEach(sub => sub(next));
  };

  const isTracked = (examId: string) => trackedExams.includes(examId);

  return { trackedExams, toggleTrackedExam, isTracked };
}
