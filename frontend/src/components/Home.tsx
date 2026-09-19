import React from 'react';
import { Compass, Sparkles, BookOpen, GraduationCap, Briefcase, Award, Users, AlertTriangle, ShieldCheck, HeartPulse, UserCheck, ChevronRight, LayoutDashboard, School } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface HomeProps {
  onNavigate: (tab: string) => void;
  onOpenCounselor: () => void;
}

export default function Home({ onNavigate, onOpenCounselor }: HomeProps) {
  const { currentUser } = useAuth();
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
      desc: 'Choosing a pathway merely because childhood neighborhood friends are booking seats, instead of exploring structured individual aptitude indexes.',
      icon: Users,
      color: 'text-rose-600 bg-rose-50 border-rose-100',
      onClick: () => {
        window.dispatchEvent(new CustomEvent('navigate-tab-with-search', { detail: { tab: 'quiz' } }));
      },
      actionText: 'Start Aptitude Assessment ➔'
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
      id: 'quiz',
      title: 'Aptitude Assessment',
      desc: 'Take our simulated scenario quiz to map cognitive traits with AI recommendations.',
      icon: Award,
      actionText: 'Start Assessment Now',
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
      
      {/* Immersive Welcome Banner */}
      <div className="bg-gradient-to-br from-blue-900 to-indigo-950 text-white rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Compass className="w-[400px] h-[400px] -mr-32 -mt-32" />
        </div>
        
        <div className="relative z-10 max-w-4xl space-y-6">
          <span className="bg-blue-500/30 text-blue-100 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
            Welcome to U THINK
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-none text-white">
            Which Career Platform is Your Perfect Fit?
          </h1>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-3xl">
            Passing 10th grade is the most critical crossroad of an Indian graduate's lifetime. Here, you transition from basic schooling to selecting a life branch. U THINK provides tools to clarify paths so you make choices based on verified research and structured assessment.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              onClick={() => onNavigate('quiz')}
              className="bg-blue-600 hover:bg-blue-700 transition-all text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-blue-200 animate-pulse" />
              Take Free Aptitude Test
            </button>
            <button
              onClick={onOpenCounselor}
              className="bg-slate-800/80 hover:bg-slate-800 text-white border border-slate-700 font-semibold text-xs sm:text-sm px-6 py-3 rounded-xl cursor-pointer"
            >
              Ask AI Advisior Now
            </button>
            {currentUser && (
              <button
                onClick={() => onNavigate('dashboard')}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-xl flex items-center gap-1.5 shadow-md cursor-pointer transition-all"
              >
                <LayoutDashboard className="w-4 h-4 text-emerald-200" />
                Go to Student Dashboard ➔
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Challenges Section */}
      <div className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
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
                className="bg-white border border-slate-100 rounded-2xl p-6 flex items-start gap-4 transition-all duration-200"
              >
                <div className={`p-3 rounded-xl border shrink-0 ${ch.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="space-y-2 flex-1">
                  <h4 className="font-extrabold text-slate-900 text-sm sm:text-base flex items-center justify-between gap-2">
                    <span>{ch.title}</span>
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                    {ch.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Explore Tools Hub Section */}
      <div className="space-y-6 pt-4">
        <div className="border-b border-slate-100 pb-4">
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
            U THINK Career Suite
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Navigate through our comprehensive modules to explore resources and plan your educational roadmap.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modulesPreview.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.id}
                className={`border rounded-2xl p-6 flex flex-col justify-between space-y-4 hover:shadow-md transition-all bg-white relative group`}
              >
                <div className="space-y-2">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${mod.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                    {mod.title}
                  </h4>
                  <p className="text-xs text-slate-600 font-sans leading-relaxed">
                    {mod.desc}
                  </p>
                </div>

                <button
                  onClick={() => onNavigate(mod.id)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-700 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>{mod.actionText}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}

          {/* Prompt advisor card */}
          <div className="border border-indigo-100 bg-indigo-50/10 rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <span className="bg-indigo-100 text-indigo-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                24/7 AI Companion
              </span>
              <h4 className="font-extrabold text-slate-900 text-sm sm:text-base">
                Ask U THINK AI Advisor
              </h4>
              <p className="text-xs text-slate-600 font-sans leading-relaxed">
                Need details about NEET eligibility, JEE cutoffs, state polytechnic entrance, or specific medical exams? Our advisor is ready to answer immediately.
              </p>
            </div>

            <button
              onClick={onOpenCounselor}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white transition-all py-2 rounded-xl text-xs font-bold cursor-pointer"
            >
              Ask Advisor Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
