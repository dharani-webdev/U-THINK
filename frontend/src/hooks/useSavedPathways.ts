import { useState, useEffect } from 'react';

const getStoredPathways = (): any[] => {
  try {
    const stored = localStorage.getItem('saved_pathways');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

let globalSavedPathways = getStoredPathways();
const subscribers = new Set<(state: any[]) => void>();

export function useSavedPathways() {
  const [savedPathways, setSavedPathways] = useState<any[]>(globalSavedPathways);

  useEffect(() => {
    subscribers.add(setSavedPathways);
    if (savedPathways !== globalSavedPathways) {
      setSavedPathways(globalSavedPathways);
    }
    return () => {
      subscribers.delete(setSavedPathways);
    };
  }, []);

  const toggleSavedPathway = (pathway: { id: string, title: string, type: string, institute?: string }) => {
    const isSaved = globalSavedPathways.some(p => p.id === pathway.id);
    const next = isSaved
      ? globalSavedPathways.filter(p => p.id !== pathway.id)
      : [...globalSavedPathways, { ...pathway, match: '90%' }]; // mock match score
      
    globalSavedPathways = next;
    try {
      localStorage.setItem('saved_pathways', JSON.stringify(next));
    } catch {}
    subscribers.forEach(sub => sub(next));
  };

  const isSaved = (id: string) => savedPathways.some(p => p.id === id);

  return { savedPathways, toggleSavedPathway, isSaved };
}
