import React from 'react';
import { User, Bookmark, Bell, Target, TrendingUp, Map, BookOpen, ChevronRight, Check, Trash2, BadgeCheck, RefreshCw } from 'lucide-react';
import { useTrackedExams } from '../hooks/useTrackedExams';
import { useSavedPathways } from '../hooks/useSavedPathways';
import { useReminders } from '../hooks/useReminders';
import { EditProfileModal } from './EditProfileModal';
import { useState, useEffect, useMemo } from 'react';
import { EXAMS_DB } from '../data/exams';
import { useAuth } from '../contexts/AuthContext';
import { ProfilePictureUpload } from './ProfilePictureUpload';
import { getProfile, UserProfile } from '../api/userApi';
import { getNotifications, NotificationItem } from '../api/notificationApi';
import { useNavigate } from 'react-router-dom';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { trackedExams, toggleTrackedExam } = useTrackedExams();
  const { savedPathways, toggleSavedPathway } = useSavedPathways();
  const { reminders, toggleReminder } = useReminders();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [customPhotoURL, setCustomPhotoURL] = useState<string | undefined>(undefined);
  const [aptitudeResult, setAptitudeResult] = useState<any>(null);
  const [matchedNotifs, setMatchedNotifs] = useState<NotificationItem[]>([]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.classList.add('ring-4', 'ring-indigo-500/20', 'transition-all', 'duration-500');
      setTimeout(() => {
        element.classList.remove('ring-4', 'ring-indigo-500/20');
      }, 1500);
    }
  };

  const fetchProfile = async () => {
    try {
      setLoadingProfile(true);
      const aptitudeDone = !!localStorage.getItem('aptitude_test_result');
      const data = await getProfile(aptitudeDone);
      setProfile(data);
      // Keep photo in sync with localStorage override (for instant preview)
      const localPhoto = localStorage.getItem('custom_photo_url');
      setCustomPhotoURL(localPhoto || data.photoURL || undefined);
    } catch (err) {
      console.error('Failed to load profile:', err);
    } finally {
      setLoadingProfile(false);
    }
  };

  const fetchMatchedNotifs = async () => {
    try {
      const res = await getNotifications();
      if (res?.notifications) {
        setMatchedNotifs(res.notifications.filter(n => n.matchScore >= 60).slice(0, 3));
      }
    } catch (err) {
      console.error('Failed to fetch matched notifs:', err);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchMatchedNotifs();

    const storedResult = localStorage.getItem('aptitude_test_result');
    if (storedResult) {
      try { setAptitudeResult(JSON.parse(storedResult)); } catch {}
    }

    const handleProfileUpdate = () => {
      fetchProfile();
      fetchMatchedNotifs();
      const storedResult = localStorage.getItem('aptitude_test_result');
      if (storedResult) {
        try { setAptitudeResult(JSON.parse(storedResult)); } catch {}
      }
    };

    window.addEventListener('profile_updated', handleProfileUpdate);
    return () => window.removeEventListener('profile_updated', handleProfileUpdate);
  }, []);

  // Displayed profile fields (fallback to auth context values)
  const displayName = profile?.name || currentUser?.displayName || currentUser?.name || 'Student';
  const displayPhoto = customPhotoURL || profile?.photoURL || currentUser?.photoURL;
  const profileStrength = profile?.profileStrength ?? 5;

  const locationStr = [profile?.city, profile?.state].filter(Boolean).join(', ') || 'Location not set';
  const academicInfo = [profile?.classLevel, profile?.board].filter(Boolean).join(' • ') || 'Academic info not set';
  const streamInfo = profile?.stream || '';
  const targetExam = profile?.targetExam || 'Not set';
  const interests = profile?.interests?.length ? profile.interests : [];
  const bio = profile?.bio || '';

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header Profile Section */}
      <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row items-center gap-6">
        <div className="relative">
          <ProfilePictureUpload
            currentPhotoURL={displayPhoto}
            onPhotoUpdated={(url) => {
              setCustomPhotoURL(url);
              fetchProfile(); // re-fetch to get updated profileStrength
            }}
          />
          <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white text-[10px] font-bold px-2 py-1 rounded-full border-2 border-white z-10 pointer-events-none">
            PRO
          </div>
        </div>
        <div className="text-center md:text-left flex-1">
          <div className="flex flex-col md:flex-row md:items-center gap-2 mb-1">
            <h1 className="text-2xl font-black text-slate-900">{displayName}</h1>
            {academicInfo && (
              <>
                <span className="hidden md:block text-slate-300">•</span>
                <span className="text-slate-400 font-bold text-sm bg-slate-50 px-2 py-0.5 rounded-md self-center md:self-auto">
                  {academicInfo}
                </span>
              </>
            )}
          </div>
          {bio && <p className="text-slate-500 font-medium">{bio}</p>}
          <p className="text-slate-400 text-xs font-semibold mt-1">📍 {locationStr}</p>
          {streamInfo && (
            <p className="text-blue-600 text-xs font-bold mt-1">📚 {streamInfo}</p>
          )}
          {profile?.degree && !['10', '11', '12', 'diploma', 'ms', 'phd'].some(k => (profile?.classLevel || '').toLowerCase().includes(k)) && (
            <p className="text-indigo-600 text-xs font-bold mt-1">🎓 {profile.degree}{profile.specialization ? ` - ${profile.specialization}` : ''}</p>
          )}
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-3">
            {interests.map((interest, i) => (
              <span key={i} className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                {interest}
              </span>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 mt-4">
            <span
              onClick={() => setIsEditModalOpen(true)}
              className="bg-blue-50 text-blue-700 text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 border border-blue-100 cursor-pointer hover:bg-blue-100 transition-colors group"
              title="Click to edit target"
            >
              <Target className="w-3.5 h-3.5 group-hover:rotate-12 transition-transform" /> Target: {targetExam}
            </span>
            <span className={`text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 border ${
              profileStrength >= 80 ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
              profileStrength >= 50 ? 'bg-amber-50 text-amber-700 border-amber-100' :
              'bg-rose-50 text-rose-700 border-rose-100'
            }`}>
              <TrendingUp className="w-3.5 h-3.5" /> Profile Strength: {profileStrength}%
            </span>
          </div>
        </div>

        <div className="shrink-0 flex gap-2 w-full md:w-auto">
          <button onClick={() => setIsEditModalOpen(true)} className="flex-1 md:flex-none bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold text-sm px-5 py-2.5 rounded-xl transition-colors cursor-pointer shadow-sm">
            Edit Profile
          </button>
          <button onClick={fetchProfile} className="bg-slate-50 hover:bg-slate-100 text-slate-600 p-2.5 rounded-xl border border-slate-200 transition-colors cursor-pointer" title="Refresh profile">
            <RefreshCw className={`w-5 h-5 ${loadingProfile ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Statistics Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Exams Tracked', value: trackedExams.length, icon: Bookmark, color: 'text-indigo-600', bg: 'bg-indigo-50', id: 'tracked-exams-section' },
          { label: 'Saved Pathways', value: savedPathways.length, icon: Map, color: 'text-emerald-600', bg: 'bg-emerald-50', id: 'saved-pathways-section' },
          { label: 'Reminders', value: reminders.length, icon: Bell, color: 'text-rose-600', bg: 'bg-rose-50', id: 'reminders-section' },
          { label: 'Interests', value: interests.length, icon: Target, color: 'text-blue-600', bg: 'bg-blue-50', action: () => setIsEditModalOpen(true) },
        ].map((stat, i) => (
          <button
            key={i}
            onClick={() => {
              if (stat.action) { stat.action(); }
              else if (stat.id) { scrollToSection(stat.id); }
            }}
            className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 text-left w-full hover:shadow-md hover:border-slate-300 transition-all duration-200 active:scale-[0.98] group cursor-pointer"
          >
            <div className={`${stat.bg} p-2.5 rounded-xl group-hover:scale-110 transition-transform`}>
              <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div className="flex-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <div className="flex items-baseline justify-between">
                <p className="text-lg font-black text-slate-900">{stat.value}</p>
                <span className="text-[9px] font-black text-slate-400 group-hover:text-indigo-600 transition-colors uppercase tracking-wider">
                  {stat.label === 'Interests' ? 'Edit ✎' : 'View →'}
                </span>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Completion */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-black text-slate-800 flex items-center gap-2">
                <BadgeCheck className="w-5 h-5 text-blue-600" />
                Profile Completion
              </h3>
              <span className={`text-xs font-black px-2 py-1 rounded-md ${
                profileStrength >= 80 ? 'text-emerald-700 bg-emerald-50' :
                profileStrength >= 50 ? 'text-amber-700 bg-amber-50' :
                'text-blue-600 bg-blue-50'
              }`}>
                {profileStrength}% Complete
              </span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div
                className="bg-blue-600 h-full transition-all duration-1000 ease-out"
                style={{ width: `${profileStrength}%` }}
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-2 font-medium">
              {profileStrength < 50
                ? '⚡ Complete your profile to unlock better AI recommendations.'
                : profileStrength < 80
                ? '🚀 Almost there! Add more details for personalized career analysis.'
                : '🎉 Great profile! Your AI recommendations are fully personalized.'}
            </p>
          </div>

          {/* ─── Profile Matched Real-Time Notifications ─── */}
          <div id="personalized-notifications-section" className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 transition-all duration-300 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
                  <Bell className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-black text-slate-900 leading-tight">
                    Notifications Matched to Your Profile
                  </h2>
                  <p className="text-xs text-slate-500">
                    Filtered for your qualification ({profile?.qualification || profile?.classLevel || 'General'}) &amp; target goals
                  </p>
                </div>
              </div>
              <button
                onClick={() => navigate('/notifications')}
                className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-xl transition cursor-pointer"
              >
                View All →
              </button>
            </div>

            {matchedNotifs.length === 0 ? (
              <div className="text-center p-6 border border-dashed border-slate-200 rounded-2xl bg-slate-50 text-xs text-slate-500">
                <Bell className="w-6 h-6 text-slate-300 mx-auto mb-1.5" />
                <p className="font-bold">No custom notifications matched yet.</p>
                <p className="text-slate-400 mt-0.5">Complete your profile to unlock custom job and exam recommendations.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {matchedNotifs.map((item) => (
                  <div
                    key={item._id}
                    onClick={() => navigate('/notifications')}
                    className="p-4 rounded-2xl border border-slate-100 bg-slate-50/60 hover:bg-white hover:border-blue-200 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-2"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="text-[9px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700 px-2 py-0.5 rounded">
                          {item.type.replace('_', ' ')}
                        </span>
                        <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                          {item.matchScore}% Match
                        </span>
                      </div>
                      <h4 className="text-xs font-bold text-slate-900 line-clamp-2 leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{item.organization}</p>
                    </div>

                    <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-500">
                      <span>{item.location}</span>
                      <span className="font-bold text-rose-600">
                        {item.daysLeft <= 7 ? `Closes in ${item.daysLeft}d` : 'Active'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Saved Courses & Pathways */}
          <div id="saved-pathways-section" className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-indigo-500" />
                Saved Pathways &amp; Courses
              </h2>
              <button
                onClick={() => { window.dispatchEvent(new CustomEvent('navigate-tab-with-search', { detail: { tab: 'degrees' } })); }}
                className="text-sm font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="space-y-4">
              {savedPathways.length === 0 ? (
                <div className="text-center p-8 border border-dashed border-slate-200 rounded-2xl bg-slate-50">
                  <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-500">No pathways saved yet.</p>
                  <p className="text-xs text-slate-400 mt-1">Explore Streams and Degrees to save your favorites.</p>
                </div>
              ) : savedPathways.map((item, idx) => (
                <div key={idx} className="group flex items-center justify-between p-4 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-colors">
                  <div
                    className="flex-1 cursor-pointer"
                    onClick={() => {
                      if (item.type === 'STREAM' || item.id.startsWith('stream-pathway-')) {
                        const courseName = item.title.replace(' Academic Pathway', '');
                        window.dispatchEvent(new CustomEvent('navigate-tab-with-search', { detail: { tab: 'streams', coursePreset: courseName } }));
                      } else {
                        window.dispatchEvent(new CustomEvent('navigate-tab-with-search', { detail: { tab: 'degrees', degreePreset: item.title } }));
                      }
                    }}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[9px] font-black uppercase tracking-wider bg-slate-100 text-slate-500 px-2 py-0.5 rounded">{item.type}</span>
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">{item.match} Match</span>
                    </div>
                    <h3 className="font-bold text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{item.institute}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleSavedPathway(item); }}
                      className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                      title="Remove from saved"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <ChevronRight className="w-5 h-5 text-slate-300" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* My Tracked Exams */}
          <div id="tracked-exams-section" className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-indigo-500" />
                My Tracked Exams
              </h2>
              <button
                onClick={() => { window.dispatchEvent(new CustomEvent('navigate-tab-with-search', { detail: { tab: 'exams' } })); }}
                className="text-sm font-bold text-indigo-600 hover:text-indigo-700"
              >
                Browse Exams
              </button>
            </div>

            <div className="space-y-4">
              {trackedExams.length === 0 ? (
                <div className="text-center p-8 border border-dashed border-slate-200 rounded-2xl bg-slate-50">
                  <Bookmark className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-500">No exams tracked yet.</p>
                  <p className="text-xs text-slate-400 mt-1">Bookmark exams from the Exams Hub to see them here.</p>
                </div>
              ) : (
                trackedExams.map(examId => {
                  const exam = EXAMS_DB.find(e => e.id === examId);
                  if (!exam) return null;
                  return (
                    <div key={exam.id} className="group flex items-center justify-between p-4 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-colors">
                      <div
                        className="flex-1 cursor-pointer"
                        onClick={() => { window.dispatchEvent(new CustomEvent('navigate-tab-with-search', { detail: { tab: 'exams', search: exam.name } })); }}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[9px] font-black uppercase tracking-wider bg-blue-50 text-blue-600 px-2 py-0.5 rounded border border-blue-100">
                            {(exam as any).category || (exam as any).type}
                          </span>
                        </div>
                        <h3 className="font-bold text-slate-900">{exam.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">{(exam as any).fullName}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => { e.stopPropagation(); toggleTrackedExam(exam.id); }}
                          className="p-2 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                          title="Stop tracking this exam"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <ChevronRight className="w-5 h-5 text-slate-300" />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Career Roadmap Banner */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-900 rounded-3xl p-6 shadow-md text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <Map className="w-32 h-32" />
            </div>
            <div className="relative z-10">
              <h2 className="text-xl font-black mb-2 flex items-center gap-2">
                <Map className="w-5 h-5 text-amber-400" />
                Your Custom Career Roadmap
              </h2>
              <p className="text-sm text-indigo-100/80 max-w-md mb-6 font-medium">
                We've analyzed your academic interests and preferences to map out your journey from 10th standard to a Master's degree.
              </p>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigate('/roadmap')}
                  className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-black text-sm px-5 py-2.5 rounded-xl transition-colors shadow-sm cursor-pointer"
                >
                  View Roadmap
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Reminders / Upcoming Events */}
          <div id="reminders-section" className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 transition-all duration-300">
            <h2 className="text-lg font-black text-slate-900 mb-4 flex items-center gap-2">
              <Bell className="w-5 h-5 text-rose-500" />
              Reminders &amp; Deadlines
            </h2>
            <div className="space-y-4">
              {reminders.length === 0 ? (
                <div className="text-center p-4">
                  <p className="text-sm font-bold text-slate-500">No active reminders.</p>
                </div>
              ) : reminders.map(examId => {
                const exam = EXAMS_DB.find(e => e.id === examId);
                if (!exam) return null;
                return (
                  <div key={exam.id} className="group flex items-center justify-between p-3 border-l-2 border-amber-500 hover:bg-slate-50 transition-colors rounded-r-lg relative">
                    <div
                      className="flex-1 cursor-pointer"
                      onClick={() => { window.dispatchEvent(new CustomEvent('navigate-tab-with-search', { detail: { tab: 'exams', search: exam.name } })); }}
                    >
                      <div className="absolute w-2 h-2 bg-amber-500 rounded-full -left-[5px] top-4" />
                      <p className="text-[10px] font-black text-amber-600 uppercase tracking-wider mb-0.5">Upcoming</p>
                      <h4 className="text-sm font-bold text-slate-900 leading-tight">{exam.name} Deadline</h4>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleReminder(exam.id, exam.name); }}
                      className="p-1.5 text-slate-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                      title="Remove reminder"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Tools */}
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
            <h2 className="text-sm font-black text-slate-900 mb-4 uppercase tracking-wider text-slate-400">
              Quick Tools
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => { localStorage.setItem('degrees_tab_active_preset', 'compare'); window.dispatchEvent(new CustomEvent('navigate-tab-with-search', { detail: { tab: 'degrees' } })); }}
                className="bg-slate-50 hover:bg-slate-100 p-4 rounded-2xl border border-slate-100 transition-colors flex flex-col items-center justify-center gap-2 text-center group w-full cursor-pointer"
              >
                <BookOpen className="w-6 h-6 text-indigo-500 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-black text-slate-700">Compare Degrees</span>
              </button>
              <button
                onClick={() => { window.dispatchEvent(new CustomEvent('navigate-tab-with-search', { detail: { tab: 'jobs' } })); }}
                className="bg-slate-50 hover:bg-slate-100 p-4 rounded-2xl border border-slate-100 transition-colors flex flex-col items-center justify-center gap-2 text-center group w-full cursor-pointer"
              >
                <TrendingUp className="w-6 h-6 text-emerald-500 group-hover:scale-110 transition-transform" />
                <span className="text-[10px] font-black text-slate-700">Salary Explorer</span>
              </button>
            </div>
          </div>

          {/* Tracking Summary */}
          <div className="bg-slate-50 rounded-3xl p-6 border border-slate-200/50">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">
              Saved Items Control
            </h3>
            <p className="text-[10px] text-slate-400 mb-4 leading-relaxed">
              These are verified academic pathways and exams saved to your profile. They are <strong>view-only</strong> official records. You can remove them at any time using the trash icon.
            </p>
            <ul className="space-y-3">
              {[
                { label: 'Career Roadmap Profile', desc: 'Persistent across sessions' },
                { label: 'Saved Degree Pathways', desc: 'Syncs to your browser storage' },
                { label: 'Exam Deadlines', desc: 'Tracked in your notification registry' },
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <div className="bg-white p-1.5 rounded-lg border border-slate-100 shrink-0">
                    <Check className="w-3.5 h-3.5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-700">{item.label}</p>
                    <p className="text-[10px] text-slate-500">{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSaved={fetchProfile}
      />
    </div>
  );
}
