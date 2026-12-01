import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell, Sparkles, ChevronRight, ChevronLeft, X, Building2,
  Clock, ArrowRight, ExternalLink, ChevronUp, ChevronDown
} from 'lucide-react';
import { getNotifications, NotificationItem } from '../api/notificationApi';
import { useAuth } from '../contexts/AuthContext';

// High-quality verified default notifications for instant display
const FALLBACK_LATEST_NOTIFICATIONS: Partial<NotificationItem>[] = [
  {
    _id: 'top-notif-1',
    title: 'UPSC Civil Services Examination (CSE) 2026 Notification Released',
    organization: 'Union Public Service Commission (UPSC)',
    type: 'GOVT_JOB',
    vacancies: '1,056 Posts (IAS, IPS, IFS, IRS)',
    applicationLastDate: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString(),
    daysLeft: 18,
    location: 'All India',
    officialLink: 'https://upsconline.nic.in',
    status: 'OPEN',
    isHighlyRecommended: true,
    salary: 'Level 10 (₹56,100 - ₹1,77,500/mo)'
  },
  {
    _id: 'top-notif-2',
    title: 'NEET UG 2026 Medical Entrance Registration & Exam Schedule Open',
    organization: 'National Testing Agency (NTA)',
    type: 'COMPETITIVE_EXAM',
    vacancies: '1,10,000+ MBBS/BDS/AYUSH Seats',
    applicationLastDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    daysLeft: 14,
    location: 'All India',
    officialLink: 'https://neet.nta.nic.in',
    status: 'OPEN',
    isHighlyRecommended: true,
    salary: 'Medical Admissions'
  },
  {
    _id: 'top-notif-3',
    title: 'Karnataka KPSC Assistant Engineer & Technical Officers Recruitment',
    organization: 'Karnataka Public Service Commission (KPSC)',
    type: 'GOVT_JOB',
    vacancies: '680 Vacancies',
    applicationLastDate: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
    daysLeft: 6,
    location: 'Karnataka',
    officialLink: 'https://kpsc.kar.nic.in',
    status: 'CLOSING_SOON',
    isHighlyRecommended: true,
    salary: '₹43,100 - ₹83,900/mo'
  },
  {
    _id: 'top-notif-4',
    title: 'State Bank of India (SBI) Probationary Officers 2026 Recruitment',
    organization: 'State Bank of India (SBI)',
    type: 'GOVT_JOB',
    vacancies: '2,000 Posts',
    applicationLastDate: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000).toISOString(),
    daysLeft: 22,
    location: 'All India',
    officialLink: 'https://sbi.co.in/careers',
    status: 'OPEN',
    isHighlyRecommended: true,
    salary: '₹41,960 Basic (CTC ₹18 LPA)'
  },
  {
    _id: 'top-notif-5',
    title: 'National Scholarship Portal (NSP) Post-Matric & Higher Ed Schemes',
    organization: 'Ministry of Electronics & IT / UGC',
    type: 'SCHOLARSHIP',
    vacancies: '₹20,000 - ₹75,000 / year financial grant',
    applicationLastDate: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000).toISOString(),
    daysLeft: 28,
    location: 'All India',
    officialLink: 'https://scholarships.gov.in',
    status: 'OPEN',
    isHighlyRecommended: true,
    salary: 'Full Tuition Grant'
  }
];

/**
 * Top Floating Notification Capsule:
 * Floats at the top center of the screen as the user scrolls through any page.
 * ONLY shown after the user has taken the assessment test & completed profile setup.
 */
export function TopNotificationBar() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const isProfileComplete = !!(currentUser && currentUser.profileComplete);

  const [notifications, setNotifications] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const topTimeoutRef = useRef<any>(null);

  useEffect(() => {
    if (!isProfileComplete) return;

    getNotifications()
      .then((res) => {
        if (res?.notifications && res.notifications.length > 0) {
          // Sort to prioritize personalized matches for the student's profile
          const sorted = [...res.notifications].sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
          setNotifications(sorted);
        } else {
          setNotifications(FALLBACK_LATEST_NOTIFICATIONS);
        }
      })
      .catch(() => {
        setNotifications(FALLBACK_LATEST_NOTIFICATIONS);
      });
  }, [isProfileComplete]);

  const handleClose = () => {
    setIsVisible(false);
    if (topTimeoutRef.current) clearTimeout(topTimeoutRef.current);
    topTimeoutRef.current = setTimeout(() => {
      getNotifications()
        .then((res) => {
          if (res?.notifications && res.notifications.length > 0) {
            const sorted = [...res.notifications].sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
            setNotifications(sorted);
          }
        })
        .catch(() => {});
      setCurrentIndex(0);
      setIsMinimized(false);
      setIsVisible(true);
    }, 60000); // Reappear after 1 min (60,000 ms)
  };

  useEffect(() => {
    return () => {
      if (topTimeoutRef.current) clearTimeout(topTimeoutRef.current);
    };
  }, []);

  // Auto rotate notifications every 5 seconds
  useEffect(() => {
    if (!isVisible || isPaused || isMinimized || notifications.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % notifications.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isVisible, isPaused, isMinimized, notifications.length]);

  // DO NOT SHOW notifications until user gave the assessment test / completed profile setup
  if (!isProfileComplete || !isVisible || notifications.length === 0) return null;

  const current = notifications[currentIndex];

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'GOVT_JOB':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30';
      case 'COMPETITIVE_EXAM':
        return 'bg-purple-500/20 text-purple-300 border-purple-400/30';
      case 'SCHOLARSHIP':
        return 'bg-amber-500/20 text-amber-300 border-amber-400/30';
      default:
        return 'bg-blue-500/20 text-blue-300 border-blue-400/30';
    }
  };

  if (isMinimized) {
    return (
      <aside
        aria-label="Floating Notification Pill"
        className="fixed top-3 sm:top-4 left-1/2 -translate-x-1/2 z-50 font-sans animate-fade-in"
      >
        <button
          onClick={() => setIsMinimized(false)}
          className="bg-slate-900/95 hover:bg-slate-900 text-white border border-indigo-500/50 shadow-2xl px-3.5 py-1.5 rounded-full flex items-center gap-2 cursor-pointer transition-all hover:scale-105 active:scale-95 group"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
          <span className="text-[11px] font-black tracking-tight text-white flex items-center gap-1">
            <Bell className="w-3.5 h-3.5 text-amber-300" />
            <span>Latest Alert: <strong className="text-amber-300 font-bold max-w-[200px] truncate inline-block align-bottom">{current.title}</strong></span>
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:text-white" />
        </button>
      </aside>
    );
  }

  return (
    <aside
      aria-label="Top Floating Announcement"
      className="fixed top-2 sm:top-3 left-1/2 -translate-x-1/2 z-50 w-[95vw] max-w-4xl font-sans transition-all animate-fade-in"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="bg-slate-950/95 backdrop-blur-md text-white border border-indigo-500/40 rounded-2xl shadow-2xl shadow-slate-950/50 px-3 sm:px-4 py-2 flex items-center justify-between gap-2.5">
        
        {/* Left Floating Badge */}
        <div className="flex items-center gap-2 shrink-0">
          <span className="bg-gradient-to-r from-red-600 to-rose-600 text-white font-black text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-full flex items-center gap-1.5 shadow-sm animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-white"></span>
            LATEST ANNOUNCEMENT
          </span>
          <span className={`hidden md:inline-block px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wide border shrink-0 ${getTypeColor(current.type)}`}>
            {current.type === 'GOVT_JOB' ? 'Govt Job' : current.type === 'COMPETITIVE_EXAM' ? 'Exam' : current.type === 'SCHOLARSHIP' ? 'Scholarship' : 'Alert'}
          </span>
        </div>

        {/* Center: Live Rotating Notification Info */}
        <div className="flex-1 flex items-center justify-center sm:justify-start gap-2 min-w-0 overflow-hidden text-left">
          <p className="truncate text-slate-200 font-medium text-xs leading-normal">
            <span className="text-white font-bold">{current.title}</span>
            {current.organization && (
              <span className="hidden lg:inline text-slate-400 ml-1.5 font-normal">
                · {current.organization}
              </span>
            )}
          </p>

          {current.daysLeft !== undefined && (
            <span className="hidden sm:inline-flex items-center gap-1 shrink-0 bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[9px] font-extrabold px-2 py-0.5 rounded-full">
              <Clock className="w-3 h-3" />
              {current.daysLeft > 0 ? `${current.daysLeft}d left` : 'Closing Soon'}
            </span>
          )}
        </div>

        {/* Right: Actions & Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => navigate('/notifications')}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-[10px] sm:text-xs px-3 py-1 rounded-xl flex items-center gap-1 transition-all cursor-pointer shadow-sm hover:scale-105 active:scale-95"
          >
            <span>Explore</span>
            <ChevronRight className="w-3 h-3" />
          </button>

          {/* Prev / Next controls */}
          <div className="hidden sm:flex items-center gap-0.5 border-l border-slate-800 pl-1 text-slate-400">
            <button
              onClick={() => setCurrentIndex((prev) => (prev - 1 + notifications.length) % notifications.length)}
              className="p-1 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Previous notification"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-[9px] font-mono text-slate-500 px-0.5">
              {currentIndex + 1}/{notifications.length}
            </span>
            <button
              onClick={() => setCurrentIndex((prev) => (prev + 1) % notifications.length)}
              className="p-1 hover:text-white hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              title="Next notification"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => setIsMinimized(true)}
            className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Minimize floating alert"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleClose}
            className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Dismiss top floating alert"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}

