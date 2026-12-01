import React, { useState } from 'react';
import { Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { LegalModal } from './components/LegalModal';
import Header from './components/Header';
import Home from './components/Home';
import StreamsList from './components/StreamsList';
import JobFinder from './components/JobFinder';
import CollegeFinder from './components/CollegeFinder';
import AICounselorModal from './components/AICounselorModal';
import ExamsDirectory from './components/ExamsDirectory';
import StudentDashboard from './components/StudentDashboard';
import SpecializationDetailView from './components/SpecializationDetailView';
import { Login } from './components/Login';
import { AuthReminderModal } from './components/AuthReminderModal';
import { useAuth } from './contexts/AuthContext';
import ProfileSetup from './pages/ProfileSetup';
import Roadmap from './pages/Roadmap';
import Notifications from './pages/Notifications';
import { TopNotificationBar } from './components/NotificationPopups';
import { Compass, Sparkles, MessageSquareCode, Bot } from 'lucide-react';
import aiBotAvatar from './assets/ai_bot_avatar.jpg';
import uThinkLogo from './assets/u_think_logo.jpg';

// ─── Route-aware layout shell ────────────────────────────────────
function AppShell() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser } = useAuth();

  const [isCounselorOpen, setIsCounselorOpen] = useState(false);
  const [legalModal, setLegalModal] = useState<{ isOpen: boolean; type: 'terms' | 'privacy' | null }>({ isOpen: false, type: null });
  const [selectedSpecId, setSelectedSpecId] = useState<string | null>(null);
  const [selectedJobRole, setSelectedJobRole] = useState<string | null>(null);
  const [showAuthReminder, setShowAuthReminder] = useState(false);

  // Derive activeTab from URL pathname for Header highlight
  const activeTab = location.pathname.replace('/', '') || 'home';

  // Auth reminder after 60s if not logged in
  React.useEffect(() => {
    if (!currentUser && !location.pathname.startsWith('/login') && !location.pathname.startsWith('/signup') && !showAuthReminder) {
      const timer = setTimeout(() => setShowAuthReminder(true), 60000);
      return () => clearTimeout(timer);
    }
  }, [currentUser, location.pathname, showAuthReminder]);

  // Listen for custom navigation events fired by child components
  React.useEffect(() => {
    const handleOpenCounselor = () => setIsCounselorOpen(true);

    const handleNavWithSearch = (e: Event) => {
      const customEvent = e as CustomEvent;
      if (customEvent.detail?.tab) {
        const { tab, search, streamPreset, coursePreset, examPreset, degreePreset, degreePresetToSpec, specType, specPreset } = customEvent.detail;
        if (streamPreset) localStorage.setItem('stream_preset', streamPreset);
        if (coursePreset) localStorage.setItem('course_preset', coursePreset);
        const examVal = examPreset || (tab === 'exams' && search);
        if (examVal) { localStorage.setItem('exam_preset', examVal); localStorage.setItem('exam_preset_search', examVal); }
        const degVal = degreePreset || (tab === 'degrees' && search);
        if (degVal) { localStorage.setItem('degree_preset', degVal); localStorage.setItem('degree_preset_search', degVal); }
        if (degreePresetToSpec) localStorage.setItem('degree_preset_to_spec', 'true');
        if (specType) localStorage.setItem('spec_type_preset', specType);
        const specVal = specPreset || (tab === 'specializations' && search);
        if (specVal) localStorage.setItem('spec_preset_search', specVal);
        navigate(`/${tab}`);
      }
    };

    window.addEventListener('open-counselor-with-context', handleOpenCounselor);
    window.addEventListener('navigate-tab-with-search', handleNavWithSearch);
    return () => {
      window.removeEventListener('open-counselor-with-context', handleOpenCounselor);
      window.removeEventListener('navigate-tab-with-search', handleNavWithSearch);
    };
  }, [navigate]);

  // Scroll to top on route change; clear job role if leaving jobs
  React.useEffect(() => {
    window.scrollTo(0, 0);
    if (!location.pathname.startsWith('/jobs')) setSelectedJobRole(null);
  }, [location.pathname]);

  const navigateToSpecializationDetail = (specId: string) => {
    setSelectedSpecId(specId);
    navigate('/specialization_detail');
  };

  const navigateToJobExplorer = (role?: string) => {
    setSelectedJobRole(role || null);
    navigate('/jobs');
  };

  return (
    <div className="min-h-screen bg-ambient-mesh relative flex flex-col justify-between selection:bg-blue-600 selection:text-white font-sans overflow-x-hidden">

      {/* Ambient background glowing light spheres */}
      <div className="fixed top-0 -left-32 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse-glow"></div>
      <div className="fixed top-1/3 -right-32 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none -z-10"></div>
      <div className="fixed bottom-0 left-1/4 w-96 h-96 bg-purple-400/15 rounded-full blur-3xl pointer-events-none -z-10"></div>

      {/* Top Latest Notification Ticker */}
      <TopNotificationBar />

      {/* Top Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={(tab: string) => navigate(`/${tab === 'home' ? '' : tab}`)}
        onOpenCounselor={() => setIsCounselorOpen(true)}
      />

      {/* Main Content Shell */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

        {/* System Live Banner */}
        {location.pathname !== '/' && (
          <div className="mb-6 bg-slate-900/90 backdrop-blur-md text-white rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 font-sans text-xs sm:text-sm border border-slate-800 shadow-lg shadow-slate-900/20 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-emerald-600/10 opacity-50 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10 flex items-center gap-3">
              <div className="flex items-center gap-2 bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-extrabold text-[10px] px-2.5 py-1 rounded-full uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                System Live
              </div>
              <p className="text-slate-200">
                Welcome to <strong className="text-white font-bold">U THINK</strong>. Easily explore and map 12th/Intermediate, Diploma, Paramedical, ITI, and Vocational tracks.
              </p>
            </div>
            <button
              onClick={() => navigate('/streams')}
              className="relative z-10 bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 text-amber-300 font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shrink-0 cursor-pointer text-xs transition-all hover:scale-105 active:scale-95"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" /> Explore Pathways
            </button>
          </div>
        )}

        {/* Routed Pages Container */}
        <div className="glass-card rounded-3xl min-h-[550px] border border-slate-200/80 shadow-xl shadow-slate-200/50 p-4 sm:p-8 relative overflow-hidden">
          <Routes>
            <Route path="/" element={<Home onNavigate={(tab) => navigate(`/${tab === 'home' ? '' : tab}`)} onOpenCounselor={() => setIsCounselorOpen(true)} />} />
            <Route path="/colleges" element={<CollegeFinder />} />
            <Route path="/streams" element={<StreamsList />} />
            <Route path="/exams" element={<ExamsDirectory key="exams-tab" initialTab="exams" onNavigateToSpec={navigateToSpecializationDetail} onNavigateToJobExplorer={navigateToJobExplorer} />} />
            <Route path="/degrees" element={<ExamsDirectory key="degrees-tab" initialTab="degrees" onNavigateToSpec={navigateToSpecializationDetail} onNavigateToJobExplorer={navigateToJobExplorer} />} />
            <Route path="/specializations" element={<ExamsDirectory key="specializations-tab" initialTab="specializations" onNavigateToSpec={navigateToSpecializationDetail} onNavigateToJobExplorer={navigateToJobExplorer} />} />
            <Route
              path="/specialization_detail"
              element={
                selectedSpecId ? (
                  <SpecializationDetailView
                    specId={selectedSpecId}
                    onBack={() => navigate('/specializations')}
                    onNavigateToJobExplorer={navigateToJobExplorer}
                    onNavigateToSpec={navigateToSpecializationDetail}
                  />
                ) : (
                  <Navigate to="/specializations" replace />
                )
              }
            />
            <Route path="/quiz" element={<Navigate to="/roadmap" replace />} />
            <Route path="/jobs" element={<JobFinder initialRole={selectedJobRole} />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/dashboard" element={<StudentDashboard />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </main>

      {/* Modern Footer */}
      <footer className="bg-white/80 backdrop-blur-md border-t border-slate-200/80 mt-20 font-sans relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4 col-span-1 md:col-span-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl overflow-hidden shadow-md shadow-blue-500/20 border border-slate-200/80 bg-white p-0.5 flex items-center justify-center">
                  <img src={uThinkLogo} alt="U THINK Logo" className="w-full h-full object-cover rounded-lg" />
                </div>
                <span className="text-lg font-black text-slate-900 tracking-tight">U THINK India</span>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
                A modern technical platform assisting students and young graduates with verified options, career analysis, simulated industry professionals, and career roadmaps after passing their 10th-grade secondary certifications.
              </p>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Platform modules</h4>
              <ul className="space-y-2 text-xs font-medium text-slate-600 font-sans">
                <li><button onClick={() => navigate('/')} className="hover:text-blue-600 cursor-pointer font-bold transition-colors">🏠 Home & Mission</button></li>
                <li><button onClick={() => navigate('/streams')} className="hover:text-blue-600 cursor-pointer transition-colors">Academic Streams</button></li>
                <li><button onClick={() => navigate('/exams')} className="hover:text-blue-600 cursor-pointer transition-colors">Exams & Degrees</button></li>
                <li><button onClick={() => navigate('/colleges')} className="hover:text-blue-600 cursor-pointer transition-colors">College Finder</button></li>
                <li><button onClick={() => navigate('/jobs')} className="hover:text-blue-600 cursor-pointer transition-colors">Job Explorer</button></li>
                <li><button onClick={() => navigate('/roadmap')} className="hover:text-blue-600 cursor-pointer transition-colors">My Roadmap</button></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Counselor Channels</h4>
              <ul className="space-y-2 text-xs font-medium text-slate-600">
                <li><button onClick={() => setIsCounselorOpen(true)} className="hover:text-blue-600 cursor-pointer text-left transition-colors">💬 Chat with AI Advisor (NEET/JEE info)</button></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-200/60 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400 font-medium">
            <p>© {new Date().getFullYear()} U THINK. All rights reserved. AI-Based Personalized Career Guidance.</p>
            <div className="flex gap-4">
              <button onClick={() => setLegalModal({ isOpen: true, type: 'terms' })} className="hover:text-blue-600 hover:underline transition-colors">Terms of Guidance</button>
              <button onClick={() => setLegalModal({ isOpen: true, type: 'privacy' })} className="hover:text-blue-600 hover:underline transition-colors">Privacy Charter</button>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Circular AI Counselor FAB (Bottom Right - Uplifted with 3D Bot Avatar) */}
      <button
        id="btn-floating-counselor"
        onClick={() => setIsCounselorOpen(true)}
        className="fixed bottom-8 right-6 sm:bottom-10 sm:right-8 z-[9999] w-16 h-16 sm:w-18 sm:h-18 rounded-full p-0.5 bg-gradient-to-tr from-blue-600 via-indigo-600 to-purple-600 shadow-2xl shadow-indigo-600/70 border-2 border-white ring-4 ring-indigo-500/20 hover:scale-110 active:scale-95 transition-all duration-300 flex items-center justify-center cursor-pointer group pointer-events-auto"
        title="Ask U THINK AI Counselor"
        aria-label="Ask AI Counselor"
      >
        <div className="w-full h-full rounded-full overflow-hidden relative">
          <img
            src={aiBotAvatar}
            alt="U THINK AI Counselor"
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-blue-600/10 group-hover:bg-transparent transition-colors"></div>
        </div>

        {/* Floating Sparkle Badge */}
        <div className="absolute -top-1 -left-1 bg-amber-400 text-slate-950 rounded-full p-1 shadow-md border border-white">
          <Sparkles className="w-3.5 h-3.5 fill-slate-950 animate-bounce" />
        </div>

        {/* Pulsing Live Green Status Badge */}
        <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4.5 w-4.5 bg-emerald-500 border-2 border-white"></span>
        </span>
      </button>

      {/* Overlays */}
      <AICounselorModal isOpen={isCounselorOpen} onClose={() => setIsCounselorOpen(false)} />
      <LegalModal
        isOpen={legalModal.isOpen}
        onClose={() => setLegalModal({ isOpen: false, type: null })}
        title={legalModal.type === 'terms' ? 'Terms of Guidance' : 'Privacy Charter'}
      >
        {legalModal.type === 'terms' ? (
          <div className="space-y-4">
            <h3 className="font-bold text-lg">1. Introduction</h3>
            <p>Welcome to U THINK. By accessing or using our platform, you agree to be bound by these Terms of Guidance.</p>
            <h3 className="font-bold text-lg">2. Purpose of Guidance</h3>
            <p>U THINK provides information, tools, and assessments to support career exploration. Our content is for educational and guidance purposes only.</p>
            <h3 className="font-bold text-lg">3. User Obligations</h3>
            <p>You agree to provide accurate information when using our assessment tools and are responsible for maintaining the confidentiality of your account information.</p>
            <h3 className="font-bold text-lg">4. Limitation of Liability</h3>
            <p>U THINK shall not be held liable for any direct, indirect, incidental, or consequential damages resulting from your use of the platform.</p>
            <h3 className="font-bold text-lg">5. Modification of Terms</h3>
            <p>We reserve the right to modify these terms at any time. Continued use constitutes acceptance of the new terms.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <h3 className="font-bold text-lg">1. Data Collection</h3>
            <p>We collect essential information to provide personalized career recommendations including name, contact details, educational background, and assessment responses.</p>
            <h3 className="font-bold text-lg">2. How We Use Data</h3>
            <p>Your data is used solely to enhance your experience, provide tailored guidance, and improve our services. We do not sell your personal data to third-party marketers.</p>
            <h3 className="font-bold text-lg">3. Data Security</h3>
            <p>We implement industry-standard security measures to protect your personal information from unauthorized access or disclosure.</p>
            <h3 className="font-bold text-lg">4. Cookies and Tracking</h3>
            <p>Our platform may use cookies to improve functionality. You can disable cookies in your browser settings.</p>
            <h3 className="font-bold text-lg">5. Contact Us</h3>
            <p>Questions about this Privacy Charter? Contact us at support@uthink.com.</p>
          </div>
        )}
      </LegalModal>

      <AuthReminderModal
        isOpen={showAuthReminder}
        onClose={() => setShowAuthReminder(false)}
        onNavigateToLogin={() => navigate('/login')}
        onNavigateToSignup={() => navigate('/signup')}
      />
    </div>
  );
}

// ─── Root App with Router-aware Login handling ────────────────────
export default function App() {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-950 flex flex-col items-center justify-center p-4 font-sans">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-slate-300 text-xs font-bold tracking-wider mt-4 animate-pulse">Initializing U THINK...</p>
      </div>
    );
  }

  // When website is opened by unauthenticated user, login page appears first
  if (!currentUser) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<LoginPage mode="signup" />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  // For authenticated users who haven't completed profile setup
  if (!currentUser.profileComplete) {
    return (
      <Routes>
        <Route path="/profile-setup" element={<ProfileSetupPage />} />
        <Route path="*" element={<Navigate to="/profile-setup" replace />} />
      </Routes>
    );
  }

  // For fully authenticated students with completed profile
  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/dashboard" replace />} />
      <Route path="/signup" element={<Navigate to="/dashboard" replace />} />
      <Route path="/profile-setup" element={<Navigate to="/dashboard" replace />} />
      <Route path="/*" element={<AppShell />} />
    </Routes>
  );
}

function LoginPage({ mode = 'login' }: { mode?: 'login' | 'signup' }) {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  // After login/register, redirect based on profileComplete
  React.useEffect(() => {
    if (currentUser) {
      if (!currentUser.profileComplete) {
        navigate('/profile-setup', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [currentUser, navigate]);

  return <Login onNavigate={(tab) => {
    if (tab === 'dashboard') {
      navigate('/dashboard');
    } else {
      navigate(`/${tab === 'home' ? '' : tab}`);
    }
  }} initialMode={mode} />;
}

function ProfileSetupPage() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  // If not logged in, redirect to login
  if (!currentUser) return <Navigate to="/login" replace />;
  // If already completed, go to dashboard
  if (currentUser.profileComplete) return <Navigate to="/dashboard" replace />;
  return <ProfileSetup />;
}
