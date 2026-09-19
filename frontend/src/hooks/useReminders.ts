import { useState, useEffect } from 'react';

export function useReminders() {
  const [reminders, setReminders] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('exam_reminders');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('exam_reminders', JSON.stringify(reminders));
    } catch {}
  }, [reminders]);

  const toggleReminder = (examId: string, examName: string) => {
    setReminders(prev => {
      const isCurrentlyReminded = prev.includes(examId);
      if (isCurrentlyReminded) {
        return prev.filter(id => id !== examId);
      } else {
        // Simulate a browser notification
        if ('Notification' in window && Notification.permission === 'granted') {
           new Notification(`Reminder Set: ${examName}`, {
             body: `You will be notified before the ${examName} deadline.`,
             icon: '/vite.svg'
           });
        } else if ('Notification' in window && Notification.permission !== 'denied') {
           Notification.requestPermission().then(permission => {
             if (permission === 'granted') {
               new Notification(`Reminder Set: ${examName}`, {
                 body: `You will be notified before the ${examName} deadline.`,
                 icon: '/vite.svg'
               });
             } else {
               alert(`Simulated Reminder Set: You will be notified before the ${examName} deadline.`);
             }
           });
        } else {
           alert(`Simulated Reminder Set: You will be notified before the ${examName} deadline.`);
        }
        return [...prev, examId];
      }
    });
  };

  const hasReminder = (examId: string) => reminders.includes(examId);

  return { reminders, toggleReminder, hasReminder };
}
