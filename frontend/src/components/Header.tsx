import React, { useState, useEffect, useRef } from 'react';
import uThinkLogo from '../assets/u_think_logo.jpg';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home as HomeIcon, BookOpen, Compass, Briefcase, Users, MessageSquareCode,
  GraduationCap, School, Map, Bell, ExternalLink, Sparkles, Clock, Building2, ChevronRight, X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getNotificationStats, getNotifications, NotificationItem } from '../api/notificationApi';

interface HeaderProps {
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  onOpenCounselor: () => void;
}

export default function Header({ onOpenCounselor }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout } = useAuth();
  const [customPhotoURL, setCustomPhotoURL] = useState(localStorage.getItem('custom_photo_url') || null);

  // Notification dropdown states
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [recentNotifs, setRecentNotifs] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleProfileUpdate = () => {
      setCustomPhotoURL(localStorage.getItem('custom_photo_url'));
      fetchLiveNotificationStats();
      setRecentNotifs([]);
    };
    window.addEventListener('profile_updated', handleProfileUpdate);
    return () => window.removeEventListener('profile_updated', handleProfileUpdate);
  }, [currentUser]);

  // Close notification popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close dropdown on route change
  useEffect(() => {
    setIsNotifOpen(false);
  }, [location.pathname]);

  // Derive active tab from URL
  const activeTab = location.pathname.replace('/', '') || 'home';

  // Navigation Items (Notice: Job & Exam Alerts removed from main navbar as requested)
  const navItems = [
    { id: 'home', label: 'Home Feed', icon: HomeIcon, path: '/' },
    { id: 'streams', label: 'Pathways & Streams', icon: BookOpen, path: '/streams' },
    { id: 'exams', label: 'Exams & Degrees', icon: GraduationCap, path: '/exams' },
    { id: 'colleges', label: 'College Finder', icon: School, path: '/colleges' },
    { id: 'jobs', label: 'Job Explorer', icon: Briefcase, path: '/jobs' },
    { id: 'roadmap', label: 'My Roadmap', icon: Map, path: '/roadmap' },
  ];

  const goTo = (path: string) => navigate(path);

  const displayName = currentUser?.name || 'User';
  const avatarSrc = customPhotoURL || currentUser?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=2563EB&color=fff&size=64`;

  const [totalAvailable, setTotalAvailable] = useState<number>(0);

  const fetchLiveNotificationStats = () => {
    getNotificationStats()
      .then(stats => {
        if (stats) {
          setTotalAvailable(stats.total || 0);
          setUnreadCount(stats.total || 0);
        }
      })
      .catch(() => {});
  };

  // Fetch real-time stats on load and auto-refresh every 20 seconds (Only for authenticated users who completed test/profile)
  useEffect(() => {
    if (!currentUser || !currentUser.profileComplete) return;
    fetchLiveNotificationStats();
    const timer = setInterval(fetchLiveNotificationStats, 20000);
    return () => clearInterval(timer);
  }, [currentUser]);

  // Fetch preview items when opening popover
  const handleToggleNotif = () => {
    const nextState = !isNotifOpen;
    setIsNotifOpen(nextState);
    if (nextState) {
      setLoadingNotifs(true);
      getNotifications()
        .then(res => {
          // Sort to prioritize personalized matches for the student's profile
          const sorted = [...(res.notifications || [])].sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0));
          setRecentNotifs(sorted.slice(0, 6));
          if (res.stats?.total !== undefined) {
            setTotalAvailable(res.stats.total);
            setUnreadCount(res.stats.total);
          }
        })
        .catch(() => {})
        .finally(() => setLoadingNotifs(false));
    }
  };

  return (
    <header id="app-header" className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/60 shadow-xs transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">

          {/* Logo */}
          <div className="flex items-center gap-3 cursor-pointer group" onClick={() => goTo('/')}>
            <div className="w-10 h-10 rounded-xl overflow-hidden shadow-md shadow-blue-500/25 group-hover:scale-105 transition-transform border border-slate-200/80 bg-white p-0.5 flex items-center justify-center">
              <img src={uThinkLogo} alt="U THINK Logo" className="w-full h-full object-cover rounded-lg" />
            </div>
            <div>
              <span className="text-xl font-black font-sans text-slate-900 tracking-tight flex items-center gap-2 whitespace-nowrap">
                U THINK
                <span className="bg-blue-500/10 border border-blue-500/20 text-blue-700 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Career Guide
                </span>
              </span>
              <p className="text-[11px] text-slate-400 font-sans hidden sm:block">AI-Based Personalized Career Guidance</p>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1.5 bg-slate-100/60 p-1.5 rounded-2xl border border-slate-200/60 backdrop-blur-xs">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id ||
                (item.id === 'exams' && (activeTab === 'degrees' || activeTab === 'specializations' || activeTab === 'specialization_detail'));
              return (
                <button
                  id={`nav-${item.id}`}
                  key={item.id}
                  onClick={() => goTo(item.path)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/80'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right: Notifications, User & AI Counselor */}
          <div className="flex items-center gap-2.5 sm:gap-3.5">
            
            {/* Small Notification Button with Dropdown ONLY shown after Login AND Test / Profile Setup */}
            {currentUser && currentUser.profileComplete && (
              <div className="relative" ref={notifRef}>
                <button
                  id="btn-header-notifications"
                  onClick={handleToggleNotif}
                  title={`Job & Exam Alerts (${totalAvailable} Available)`}
                  aria-label="View Job and Exam Notifications"
                  className={`relative p-2.5 rounded-2xl transition-all duration-200 flex items-center justify-center cursor-pointer ${
                    isNotifOpen
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-500/30 ring-2 ring-blue-400/40'
                      : 'bg-slate-100/80 hover:bg-slate-200/80 text-slate-700 hover:text-blue-600 border border-slate-200/70 hover:scale-105 active:scale-95'
                  }`}
                >
                  <Bell className={`w-4 h-4 ${isNotifOpen ? 'text-white' : 'text-slate-600'}`} />
                  
                  {/* Real-time pulsing badge with available number of notifications */}
                  {totalAvailable > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4.5 min-w-[18px]">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-4.5 min-w-[18px] px-1 bg-rose-600 text-white text-[9px] font-black items-center justify-center border border-white shadow-xs">
                        {totalAvailable}
                      </span>
                    </span>
                  )}
                </button>

                {/* ─── Rich Notification Dropdown Flyout ─── */}
                {isNotifOpen && (
                  <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-slate-200/90 z-50 overflow-hidden font-sans animate-fadeIn">
                    
                    {/* Dropdown Header */}
                    <div className="p-4 bg-gradient-to-r from-slate-900 to-indigo-950 text-white flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Bell className="w-4 h-4 text-emerald-400 animate-pulse" />
                        <span className="text-xs font-black uppercase tracking-wider">Job &amp; Exam Alerts</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                          {totalAvailable} Live Opportunities
                        </span>
                        <button
                          onClick={() => setIsNotifOpen(false)}
                          className="text-slate-400 hover:text-white transition cursor-pointer p-0.5"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Dropdown Notification List */}
                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 p-1">
                      {loadingNotifs ? (
                        <div className="p-8 text-center space-y-2">
                          <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
                          <p className="text-xs text-slate-500 font-medium">Fetching verified opportunities...</p>
                        </div>
                      ) : recentNotifs.length === 0 ? (
                        <div className="p-8 text-center space-y-2">
                          <p className="text-xs text-slate-500">No active alerts found right now.</p>
                        </div>
                      ) : (
                        recentNotifs.map((n) => {
                          const isUrgent = n.daysLeft <= 7 && n.daysLeft > 0;
                          return (
                            <div
                              key={n._id}
                              onClick={() => {
                                setIsNotifOpen(false);
                                goTo('/notifications');
                              }}
                              className="p-3 hover:bg-slate-50/90 rounded-2xl transition cursor-pointer space-y-1.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md uppercase ${
                                  n.type === 'GOVT_JOB'
                                    ? 'bg-indigo-50 text-indigo-700'
                                    : n.type === 'COMPETITIVE_EXAM'
                                    ? 'bg-purple-50 text-purple-700'
                                    : 'bg-amber-50 text-amber-700'
                                }`}>
                                  {n.type.replace('_', ' ')}
                                </span>

                                {isUrgent ? (
                                  <span className="text-[9px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md flex items-center gap-1">
                                    <Clock className="w-2.5 h-2.5" /> Closes in {n.daysLeft}d
                                  </span>
                                ) : (
                                  <span className="text-[9px] font-semibold text-slate-400">
                                    {n.location}
                                  </span>
                                )}
                              </div>

                              <h4 className="text-xs font-bold text-slate-800 leading-snug line-clamp-1">
                                {n.title}
                              </h4>

                              <div className="flex items-center justify-between text-[10px] text-slate-500">
                                <span className="flex items-center gap-1">
                                  <Building2 className="w-3 h-3 text-slate-400" />
                                  <span className="line-clamp-1">{n.organization}</span>
                                </span>
                                {n.matchScore >= 70 && (
                                  <span className="text-emerald-600 font-bold flex items-center gap-0.5">
                                    <Sparkles className="w-2.5 h-2.5 text-amber-500" /> {n.matchScore}% Match
                                  </span>
                                )}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Dropdown Footer Link */}
                    <div className="p-3 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
                      <span className="text-[11px] text-slate-500 font-semibold">
                        U-THINK Notification Center
                      </span>
                      <button
                        onClick={() => {
                          setIsNotifOpen(false);
                          goTo('/notifications');
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition flex items-center gap-1 cursor-pointer shadow-sm active:scale-95"
                      >
                        <span>View All</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {currentUser ? (
              <div className="flex items-center gap-2 sm:gap-3 sm:pr-3 sm:border-r border-slate-200/80 shrink-0">
                <img
                  onClick={() => goTo('/dashboard')}
                  src={avatarSrc}
                  alt="Profile"
                  title="Open Student Dashboard"
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 border-blue-500/30 hover:border-blue-600 shrink-0 cursor-pointer object-cover shadow-sm transition-all hover:scale-105"
                />
                <div className="hidden sm:flex flex-col items-start justify-center shrink-0">
                  <button
                    onClick={() => goTo('/dashboard')}
                    className="text-xs font-bold text-slate-800 hover:text-blue-600 cursor-pointer transition-colors leading-tight whitespace-nowrap"
                  >
                    {displayName}
                  </button>
                  <button
                    onClick={logout}
                    className="text-[10px] font-semibold text-slate-400 hover:text-red-600 cursor-pointer transition-colors whitespace-nowrap"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => goTo('/login')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100/80 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl border border-blue-100 transition-all cursor-pointer whitespace-nowrap"
              >
                Sign In
              </button>
            )}

            <button
              id="btn-trigger-counselor"
              onClick={onOpenCounselor}
              className="flex items-center gap-1.5 sm:gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl transition-all shadow-md shadow-slate-900/20 hover:scale-105 active:scale-95 cursor-pointer whitespace-nowrap shrink-0 border border-slate-700"
            >
              <MessageSquareCode className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-emerald-400 shrink-0 animate-pulse" />
              <span className="hidden xs:inline sm:inline">Ask AI Counselor</span>
              <span className="xs:hidden sm:hidden">AI Advisor</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="lg:hidden bg-white/95 backdrop-blur-md border-t border-slate-200/60 overflow-x-auto scrollbar-none py-2 px-3 shadow-xs">
        <div className="flex items-center gap-1.5 min-w-max">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id ||
              (item.id === 'exams' && (activeTab === 'degrees' || activeTab === 'specializations' || activeTab === 'specialization_detail'));
            return (
              <button
                id={`nav-mobile-${item.id}`}
                key={item.id}
                onClick={() => goTo(item.path)}
                className={`flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100/80 border border-slate-200/60 text-slate-700 hover:bg-slate-200/60'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
          {currentUser && (
            <button
              id="nav-mobile-dashboard"
              onClick={() => goTo('/dashboard')}
              className={`flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm'
                  : 'bg-emerald-50 border border-emerald-200 text-emerald-800 hover:bg-emerald-100'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Dashboard
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
