import React, { useState, useEffect, useMemo } from 'react';
import {
  Bell, Search, Filter, Sparkles, Building2, MapPin, Calendar, Clock,
  ExternalLink, CheckCircle2, ShieldCheck, AlertTriangle, Bookmark,
  GraduationCap, Briefcase, Award, TrendingUp, RefreshCw, ChevronDown,
  ChevronUp, ArrowRight, Layers, FileText, Check, DollarSign
} from 'lucide-react';
import {
  getNotifications,
  NotificationItem,
  NotificationStats,
  NotificationFilterParams,
  syncNotifications
} from '../api/notificationApi';
import { useAuth } from '../contexts/AuthContext';
import { useReminders } from '../hooks/useReminders';

export default function Notifications() {
  const { currentUser } = useAuth();
  const { reminders, toggleReminder, hasReminder } = useReminders();

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [userPersonalized, setUserPersonalized] = useState(false);

  // Filters
  const [activeTab, setActiveTab] = useState<'MATCHED' | 'GOVT_JOB' | 'PRIVATE_JOB' | 'COMPETITIVE_EXAM' | 'CLOSING_SOON'>('MATCHED');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('ALL');
  const [selectedQual, setSelectedQual] = useState('ALL');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchNotificationsData = async () => {
    try {
      setLoading(true);
      const params: NotificationFilterParams = {};

      if (activeTab === 'GOVT_JOB') params.type = 'GOVT_JOB';
      else if (activeTab === 'PRIVATE_JOB') params.type = 'PRIVATE_JOB';
      else if (activeTab === 'COMPETITIVE_EXAM') params.type = 'COMPETITIVE_EXAM';
      else if (activeTab === 'CLOSING_SOON') params.closingSoonOnly = true;

      if (selectedLocation !== 'ALL') params.location = selectedLocation;
      if (selectedQual !== 'ALL') params.qualification = selectedQual;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await getNotifications(params);
      setNotifications(res.notifications);
      setStats(res.stats);
      setUserPersonalized(res.userPersonalized);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotificationsData();

    const handleProfileUpdated = () => {
      fetchNotificationsData();
    };

    window.addEventListener('profile_updated', handleProfileUpdated);
    return () => window.removeEventListener('profile_updated', handleProfileUpdated);
  }, [activeTab, selectedLocation, selectedQual]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchNotificationsData();
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await syncNotifications();
      await fetchNotificationsData();
    } catch (err) {
      console.error('Failed to sync:', err);
    } finally {
      setSyncing(false);
    }
  };

  const LOCATIONS = [
    'ALL', 'Karnataka', 'All India', 'Andhra Pradesh', 'Telangana', 'Maharashtra', 'Delhi', 'Tamil Nadu'
  ];

  const QUALIFICATIONS = [
    'ALL', 'Class 12th', 'B.E', 'B.Tech', 'Graduate', 'Diploma', 'BSc', 'Commerce', 'Post Graduate'
  ];

  // Filtered notifications when 'MATCHED' tab is selected
  const displayedNotifications = useMemo(() => {
    if (activeTab === 'MATCHED') {
      return notifications.filter(n => n.matchScore >= 60 || n.isHighlyRecommended);
    }
    return notifications;
  }, [notifications, activeTab]);

  return (
    <div className="max-w-7xl mx-auto space-y-8 font-sans pb-16">
      
      {/* ─── Header Banner ────────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white rounded-3xl p-6 md:p-10 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-extrabold uppercase px-3 py-1 rounded-full flex items-center gap-1.5 animate-pulse">
                <span className="w-2 h-2 rounded-full bg-emerald-400" /> Real-Time Verified Feed
              </span>
              {userPersonalized && (
                <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[10px] font-extrabold uppercase px-3 py-1 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-300" /> AI Profile Matched
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight">
              Job &amp; Exam Notification Center
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Official Central &amp; State Government recruitments, competitive entrance exams, and private tech opportunities automatically curated and filtered for your profile.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={handleSync}
              disabled={syncing}
              className="bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs px-4 py-3 rounded-2xl transition flex items-center gap-2 cursor-pointer backdrop-blur shadow-sm disabled:opacity-50"
              title="Sync latest live notifications"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Refresh Alerts'}
            </button>
          </div>
        </div>

        {/* ─── Metric Stats Strip ─────────────────────────────────────── */}
        {stats && (
          <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-blue-500/20 text-blue-300">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <span className="text-slate-400 font-bold block text-[10px] uppercase">Active Alerts</span>
                <span className="font-black text-white text-base">{stats.total} Open</span>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-300">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <span className="text-slate-400 font-bold block text-[10px] uppercase">Govt Jobs</span>
                <span className="font-black text-emerald-300 text-base">{stats.govtJobs} Posts</span>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/20 text-purple-300">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <span className="text-slate-400 font-bold block text-[10px] uppercase">Entrance Exams</span>
                <span className="font-black text-purple-300 text-base">{stats.exams} Live</span>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-3.5 flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-500/20 text-rose-300">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <span className="text-slate-400 font-bold block text-[10px] uppercase">Closing This Week</span>
                <span className="font-black text-rose-300 text-base">{stats.closingSoon} Urgent</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ─── Search & Smart Filter Controls ─────────────────────────── */}
      <div className="bg-white rounded-3xl p-5 md:p-6 shadow-sm border border-slate-100 space-y-4">
        
        {/* Filter Tabs */}
        <div className="flex gap-2 overflow-x-auto pb-2 border-b border-slate-100 no-scrollbar">
          {[
            { key: 'MATCHED' as const, label: '🎯 Matched For You', count: stats?.matchedForYou ?? stats?.total ?? 0 },
            { key: 'GOVT_JOB' as const, label: '🏛️ Govt Jobs', count: stats?.govtJobs ?? 0 },
            { key: 'COMPETITIVE_EXAM' as const, label: '📝 Entrance Exams', count: stats?.exams ?? 0 },
            { key: 'PRIVATE_JOB' as const, label: '💼 Private Jobs', count: stats?.privateJobs ?? 0 },
            { key: 'CLOSING_SOON' as const, label: '⏳ Closing Soon', count: stats?.closingSoon ?? 0 },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-2 ${
                activeTab === tab.key
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                  activeTab === tab.key ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-700'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search Bar + Location & Qualification Dropdowns */}
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-6 relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by exam (UPSC, KCET), post (Assistant Engineer, SDE), or keyword..."
              className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium focus:ring-2 focus:ring-blue-500 outline-none transition"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full py-3 px-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
            >
              {LOCATIONS.map(loc => (
                <option key={loc} value={loc}>
                  {loc === 'ALL' ? '📍 All Locations' : `📍 ${loc}`}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={selectedQual}
              onChange={(e) => setSelectedQual(e.target.value)}
              className="w-full py-3 px-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-medium text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none cursor-pointer"
            >
              {QUALIFICATIONS.map(q => (
                <option key={q} value={q}>
                  {q === 'ALL' ? '🎓 All Qualifications' : `🎓 ${q}`}
                </option>
              ))}
            </select>
          </div>
        </form>
      </div>

      {/* ─── Notification Feed Cards ─────────────────────────────────── */}
      {loading ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-slate-100 space-y-3">
          <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
          <p className="text-sm font-bold text-slate-700">Loading Real-Time Verified Alerts...</p>
          <p className="text-xs text-slate-400">Personalizing opportunities for your qualification &amp; stream.</p>
        </div>
      ) : displayedNotifications.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-slate-100 space-y-3">
          <Bell className="w-10 h-10 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-800">No Notifications Matching Filters</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Try resetting your search query, location, or tab filters to see all available opportunities.
          </p>
          <button
            onClick={() => {
              setActiveTab('MATCHED');
              setSelectedLocation('ALL');
              setSelectedQual('ALL');
              setSearchQuery('');
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl transition"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedNotifications.map((item) => {
            const isExpanded = expandedId === item._id;
            const isClosingSoon = item.daysLeft <= 7 && item.daysLeft > 0;
            const isSaved = hasReminder(item._id);

            const lastDateFormatted = new Date(item.applicationLastDate).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric'
            });

            const examDateFormatted = item.examDate
              ? new Date(item.examDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
              : null;

            return (
              <div
                key={item._id}
                className={`bg-white rounded-3xl p-6 border transition-all duration-200 hover:shadow-lg ${
                  item.isHighlyRecommended
                    ? 'border-emerald-200/80 ring-1 ring-emerald-500/10'
                    : 'border-slate-100'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  
                  {/* Left content */}
                  <div className="space-y-2 flex-1">
                    
                    {/* Badges Row */}
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Match Score Badge */}
                      {item.matchScore && (
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                          item.matchScore >= 80
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : item.matchScore >= 60
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          <Sparkles className="w-3 h-3 text-amber-500" />
                          {item.matchScore}% Profile Match
                        </span>
                      )}

                      {/* Type Pill */}
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                        item.type === 'GOVT_JOB'
                          ? 'bg-indigo-50 text-indigo-700 border border-indigo-100'
                          : item.type === 'COMPETITIVE_EXAM'
                          ? 'bg-purple-50 text-purple-700 border border-purple-100'
                          : 'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        {item.type.replace('_', ' ')}
                      </span>

                      {/* Verified Badge */}
                      {item.isVerified && (
                        <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1 bg-slate-50 px-2 py-0.5 rounded-md">
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> {item.source}
                        </span>
                      )}

                      {/* Urgency Badge */}
                      {isClosingSoon && (
                        <span className="text-[10px] font-black text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                          <Clock className="w-3 h-3 text-rose-600" /> Closes in {item.daysLeft} days!
                        </span>
                      )}
                    </div>

                    {/* Title & Organization */}
                    <div>
                      <h2 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                        {item.title}
                      </h2>
                      <p className="text-xs font-semibold text-slate-500 mt-0.5 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-slate-400" />
                        {item.organization}
                      </p>
                    </div>

                    {/* AI Match Reason Highlight */}
                    {item.matchReason && (
                      <div className="bg-slate-50/80 border border-slate-100 rounded-xl px-3 py-1.5 text-xs text-slate-600 font-medium">
                        💡 <strong className="text-slate-800">Relevance:</strong> {item.matchReason}
                      </div>
                    )}

                    {/* Meta Chips */}
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs text-slate-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span className="font-semibold">{item.location}</span>
                      </div>

                      {item.vacancies && (
                        <div className="flex items-center gap-1">
                          <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                          <span>{item.vacancies}</span>
                        </div>
                      )}

                      {item.salary && (
                        <div className="flex items-center gap-1 text-emerald-700 font-bold">
                          <DollarSign className="w-3.5 h-3.5" />
                          <span>{item.salary}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Last Date: <strong className="text-slate-900">{lastDateFormatted}</strong></span>
                      </div>

                      {examDateFormatted && (
                        <div className="flex items-center gap-1 text-purple-700 font-semibold">
                          <Award className="w-3.5 h-3.5" />
                          <span>Exam: {examDateFormatted}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex flex-col sm:flex-row md:flex-col gap-2 shrink-0 pt-2 md:pt-0">
                    <a
                      href={item.officialLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-md shadow-blue-500/20 flex items-center justify-center gap-1.5 active:scale-95"
                    >
                      <span>Apply Official</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>

                    <button
                      onClick={() => toggleReminder(item._id, item.title)}
                      className={`font-semibold text-xs px-4 py-2.5 rounded-xl transition border flex items-center justify-center gap-1.5 cursor-pointer ${
                        isSaved
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                      <span>{isSaved ? 'Tracked' : 'Set Reminder'}</span>
                    </button>

                    <button
                      onClick={() => setExpandedId(isExpanded ? null : item._id)}
                      className="text-slate-500 hover:text-slate-800 text-[11px] font-bold flex items-center justify-center gap-1 pt-1 cursor-pointer"
                    >
                      <span>{isExpanded ? 'Hide Details' : 'Eligibility Info'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* ─── Expandable Multi-Factor Eligibility Breakdown ─── */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-600 space-y-4 bg-slate-50/70 p-5 rounded-2xl animate-fadeIn">
                    
                    {/* Eligibility Checklist Table */}
                    {item.eligibilityBreakdown && item.eligibilityBreakdown.length > 0 && (
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-900 font-extrabold text-xs flex items-center gap-1.5">
                            <ShieldCheck className="w-4 h-4 text-emerald-600" />
                            Multi-Factor Profile Eligibility Analysis
                          </span>
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md">
                            Engine Verified
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                          {item.eligibilityBreakdown.map((crit, idx) => (
                            <div
                              key={idx}
                              className={`p-3 rounded-xl border flex flex-col justify-between ${
                                crit.isEligible
                                  ? 'bg-white border-emerald-200/80 shadow-xs'
                                  : 'bg-white/80 border-slate-200 text-slate-500'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <span className="font-bold text-[11px] text-slate-800">{crit.name}</span>
                                <span className={`text-[10px] font-extrabold px-1.5 py-0.2 rounded ${
                                  crit.isEligible ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                                }`}>
                                  {crit.isEligible ? 'MATCH' : 'PARTIAL'}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500">
                                <strong className="text-slate-700">Req:</strong> {crit.requiredValue}
                              </p>
                              {crit.userValue && (
                                <p className="text-[10px] text-slate-600 mt-0.5">
                                  <strong className="text-slate-700">Your:</strong> {crit.userValue}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Required / Matched Skills */}
                    {item.requiredSkills && item.requiredSkills.length > 0 && (
                      <div>
                        <strong className="text-slate-900 block mb-1.5 font-bold">🛠️ Required &amp; Matched Skills:</strong>
                        <div className="flex flex-wrap gap-1.5">
                          {item.requiredSkills.map((sk, idx) => {
                            const isUserHas = item.matchedSkills?.includes(sk);
                            return (
                              <span
                                key={idx}
                                className={`text-[10px] font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1 ${
                                  isUserHas
                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold'
                                    : 'bg-white border border-slate-200 text-slate-600'
                                }`}
                              >
                                {isUserHas && <Check className="w-3 h-3 text-emerald-600" />}
                                {sk}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div>
                      <strong className="text-slate-900 block mb-1 font-bold">📋 Official Eligibility Details:</strong>
                      <p className="leading-relaxed bg-white p-3 rounded-xl border border-slate-200/80">{item.eligibility}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                      <div className="bg-white p-3 rounded-xl border border-slate-200/80">
                        <strong className="text-slate-900 block text-[11px] mb-0.5">🎂 Age Criteria:</strong>
                        <p className="text-xs text-slate-600 font-medium">
                          {item.ageLimit?.description || (item.ageLimit?.minAge ? `${item.ageLimit.minAge} to ${item.ageLimit.maxAge} Years` : 'Standard Rules')}
                        </p>
                      </div>

                      <div className="bg-white p-3 rounded-xl border border-slate-200/80">
                        <strong className="text-slate-900 block text-[11px] mb-0.5">💰 Application Fee:</strong>
                        <p className="text-xs text-slate-600 font-medium">{item.applicationFee || 'Refer official notification'}</p>
                      </div>

                      <div className="bg-white p-3 rounded-xl border border-slate-200/80">
                        <strong className="text-slate-900 block text-[11px] mb-0.5">🌐 Official Portal:</strong>
                        <a href={item.officialLink} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline break-all font-semibold flex items-center gap-1">
                          <span>Apply on Official Website</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
