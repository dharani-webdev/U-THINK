import React, { useState, useEffect } from 'react';
import { Compass, Sparkles, BookOpen, GraduationCap, Briefcase, Award, Users, AlertTriangle, ShieldCheck, HeartPulse, UserCheck, ChevronRight, LayoutDashboard, School, Bell, Clock, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { getNotificationStats, NotificationStats } from '../api/notificationApi';

interface HomeProps {
  onNavigate: (tab: string) => void;
  onOpenCounselor: () => void;
}

export default function Home({ onNavigate, onOpenCounselor }: HomeProps) {
  const { currentUser } = useAuth();
  const [notifStats, setNotifStats] = useState<NotificationStats | null>(null);

  useEffect(() => {
    getNotificationStats()
      .then(stats => setNotifStats(stats))
      .catch(() => {});
  }, []);
  const challenges = [
    {
      title: 'The Specialty Paradox',
      desc: 'Deciding whether to lock down specialized engineering polytechnics at age 15 or take standard schooling streams representing generic college pathways.',
      icon: AlertTriangle,
      color: 'text-amber-600 bg-amber-50 border-amber-100',
      onClick: () => {
        window.dispatchEvent(new CustomEvent('navigate-tab-with-search', { detail: { tab: 'streams', streamPreset: 'diploma' } }));
      },
      actionText: 'Explore Diploma Streams ➔'
    },
    {
      title: 'Peer Pattern pressure',
      desc: 'Choosing a pathway merely because childhood neighborhood friends are booking seats, instead of exploring structured individual career roadmaps.',
      icon: Users,
      color: 'text-rose-600 bg-rose-50 border-rose-100',
      onClick: () => {
        window.dispatchEvent(new CustomEvent('navigate-tab-with-search', { detail: { tab: 'roadmap' } }));
      },
      actionText: 'Generate Career Roadmap ➔'
    },
    {
      title: 'The Medical Cost Overload',
      desc: 'Preparing 5 years for MBBS/NEET under enormous stressful competition, compared to starting highly flexible and immediate earning Paramedical diplomas.',
      icon: HeartPulse,
      color: 'text-purple-600 bg-purple-50 border-purple-100',
      onClick: () => {
        window.dispatchEvent(new CustomEvent('navigate-tab-with-search', { detail: { tab: 'streams', streamPreset: 'paramedical' } }));
      },
      actionText: 'Explore Paramedical Paths ➔'
    },
    {
      title: 'Theoretical vs Craft Gap',
      desc: 'Entering standard 12th commerce classrooms when your mind actually excels at direct physical machine crafts, turbine wiring, or boutique operations.',
      icon: UserCheck,
      color: 'text-blue-600 bg-blue-50 border-blue-100',
      onClick: () => {
        window.dispatchEvent(new CustomEvent('navigate-tab-with-search', { detail: { tab: 'streams', streamPreset: 'iti' } }));
      },
      actionText: 'Explore ITI & Vocational Crafts ➔'
    }
  ];

  const modulesPreview = [
    {
      id: 'streams',
      title: 'Pathways & Streams',
      desc: 'Compare curriculum catalogs across 12th/Intermediate, Diploma, Paramedical, ITI & Vocational options.',
      icon: BookOpen,
      actionText: 'Explore Academic Pathways',
      color: 'border-blue-100 bg-blue-50/20 text-blue-800'
    },
    {
      id: 'exams',
      title: 'Exams & Degrees',
      desc: 'Browse entrance exams, degree programs, and specialization roadmaps.',
      icon: GraduationCap,
      actionText: 'Explore Exams & Degrees',
      color: 'border-emerald-100 bg-emerald-50/20 text-emerald-800'
    },
    {
      id: 'colleges',
      title: 'College Finder',
      desc: 'Discover institutions and explore campuses tailored to your profile.',
      icon: School,
      actionText: 'Find Colleges',
      color: 'border-purple-100 bg-purple-50/20 text-purple-800'
    },
    {
      id: 'jobs',
      title: 'Job Explorer',
      desc: 'Evaluate salary projections, growth metrics, and industrial barriers before committing.',
      icon: Briefcase,
      actionText: 'Browse Salaries',
      color: 'border-indigo-100 bg-indigo-50/20 text-indigo-800'
    }
  ];

  return (
    <div id="home-page" className="space-y-12 animate-fade-in font-sans">
      
      {/* Immersive Hero Welcome Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-blue-950 text-white rounded-3xl p-8 sm:p-12 shadow-2xl shadow-indigo-950/40 relative overflow-hidden border border-indigo-900/60 group">
        <div className="absolute top-0 right-0 p-4 opacity-15 pointer-events-none transition-transform group-hover:scale-110 duration-700">
          <Compass className="w-[450px] h-[450px] -mr-36 -mt-36 text-blue-400/30 animate-spin-slow" />
        </div>

        <div className="absolute -top-24 -left-24 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-500/20 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="relative z-10 max-w-4xl space-y-6">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-extrabold px-3 py-1.5 rounded-full uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping"></span>
            Welcome to U THINK
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-white drop-shadow-sm">
            Which Career Pathway is Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 via-indigo-200 to-purple-300">Perfect Fit?</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-300/90 leading-relaxed max-w-3xl font-normal">
            Passing 10th grade is the most critical crossroad of an Indian graduate's lifetime. Here, you transition from basic schooling to selecting a life branch. U THINK provides tools to clarify paths so you make choices based on verified research and AI-Based Personalized Career Guidance.
          </p>

          <div className="flex flex-wrap gap-4 pt-3">
            <button
              onClick={() => onNavigate('roadmap')}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 transition-all text-white font-extrabold text-xs sm:text-sm px-6 py-3.5 rounded-xl flex items-center gap-2 shadow-lg shadow-blue-600/30 cursor-pointer hover:scale-105 active:scale-95"
            >
              <Sparkles className="w-4 h-4 text-blue-200 animate-pulse" />
              Build Career Roadmap
            </button>
            <button
              onClick={onOpenCounselor}
              className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/20 font-bold text-xs sm:text-sm px-6 py-3.5 rounded-xl cursor-pointer hover:scale-105 active:scale-95 transition-all"
            >
              Ask AI Advisor Now
            </button>
            {currentUser && (
              <button
                onClick={() => onNavigate('dashboard')}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs sm:text-sm px-6 py-3.5 rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-600/30 cursor-pointer transition-all hover:scale-105 active:scale-95"
              >
                <LayoutDashboard className="w-4 h-4 text-emerald-200" />
                Go to Student Dashboard ➔
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ─── Real-Time Verified Notification Bar ─── */}
      <div className="bg-white/90 backdrop-blur-md rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-lg shadow-slate-200/40 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 flex-1">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-blue-500/25">
            <Bell className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black text-slate-900 tracking-tight flex items-center gap-1.5">
                Real-Time Job &amp; Exam Notifications
              </span>
              <span className="bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-black px-2.5 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                {notifStats?.total || 10} Available Alerts
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified Government recruitments (UPSC, KPSC, SBI, ISRO) &amp; national entrance exams (JEE, NEET, KCET) personalized for your qualification.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full md:w-auto justify-end">
          <button
            onClick={() => onNavigate('notifications')}
            className="w-full md:w-auto bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold px-5 py-3 rounded-2xl transition-all shadow-md shadow-slate-900/20 flex items-center justify-center gap-1.5 cursor-pointer hover:scale-105 active:scale-95"
          >
            <span>Explore All Alerts</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Challenges Section */}
      <div className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-blue-600 text-xs font-bold uppercase tracking-wider bg-blue-50 border border-blue-100 px-3 py-1 rounded-full">
            Key Guidance Insights
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            Critical Challenges Faced After 10th
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Why do over 65% of students regret their post-10th selection? Recognizing these mental traps is the first step toward building a successful career.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {challenges.map((ch, idx) => {
            const Icon = ch.icon;
            return (
              <div
                key={idx}
                onClick={ch.onClick}
                className="bg-white/90 border border-slate-200/80 hover:border-blue-300 rounded-2xl p-6 flex items-start gap-4 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1 cursor-pointer group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-blue-500/5 to-transparent rounded-bl-full pointer-events-none group-hover:scale-150 transition-transform"></div>
                <div className={`p-3.5 rounded-xl border shrink-0 ${ch.color} shadow-sm group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-2 flex-1">
                  <h4 className="font-extrabold text-slate-900 text-sm sm:text-base flex items-center justify-between gap-2">
                    <span>{ch.title}</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                    {ch.desc}
                  </p>
                  <div className="pt-1 text-xs font-bold text-blue-600 group-hover:text-blue-700 flex items-center gap-1">
                    <span>{ch.actionText}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Explore Tools Hub Section */}
      <div className="space-y-6 pt-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-4">
          <div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              U THINK Career Suite
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Navigate through our comprehensive modules to explore resources and plan your educational roadmap.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modulesPreview.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.id}
                className="bg-white/90 border border-slate-200/80 hover:border-blue-400 rounded-2xl p-6 flex flex-col justify-between space-y-4 hover:shadow-xl hover:shadow-indigo-500/10 hover:-translate-y-1.5 transition-all duration-300 relative group overflow-hidden"
              >
                <div className="space-y-3">
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${mod.color} shadow-xs group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-extrabold text-slate-900 text-base">
                    {mod.title}
                  </h4>
                  <p className="text-xs text-slate-600 font-sans leading-relaxed">
                    {mod.desc}
                  </p>
                </div>

                <button
                  onClick={() => onNavigate(mod.id)}
                  className="w-full bg-slate-900 group-hover:bg-gradient-to-r group-hover:from-blue-600 group-hover:to-indigo-600 text-white transition-all py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md cursor-pointer group-hover:shadow-blue-500/25"
                >
                  <span>{mod.actionText}</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            );
          })}

          {/* Prompt advisor card */}
          <div className="border border-indigo-200/80 bg-gradient-to-br from-indigo-50/80 via-purple-50/40 to-blue-50/80 rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition-all">
            <div className="space-y-3">
              <span className="bg-indigo-600 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase tracking-wider shadow-xs">
                24/7 AI Companion
              </span>
              <h4 className="font-extrabold text-slate-900 text-base">
                Ask U THINK AI Advisor
              </h4>
              <p className="text-xs text-slate-600 font-sans leading-relaxed">
                Need details about NEET eligibility, JEE cutoffs, state polytechnic entrance, or specific medical exams? Our advisor is ready to answer immediately.
              </p>
            </div>

            <button
              onClick={onOpenCounselor}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white transition-all py-2.5 rounded-xl text-xs font-extrabold shadow-md shadow-indigo-500/20 hover:scale-105 active:scale-95 cursor-pointer"
            >
              Ask Advisor Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
