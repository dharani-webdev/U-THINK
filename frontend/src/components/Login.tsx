import React, { useState } from 'react';
import {
  BrainCircuit,
  Lock,
  Mail,
  User as UserIcon,
  Phone,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  GraduationCap,
  Target,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ForgotPasswordModal } from './ForgotPasswordModal';

interface LoginProps {
  onNavigate: (view: string) => void;
  initialMode?: 'login' | 'register' | 'signup';
}

const COUNTRY_CODES = [
  { code: '+91', country: 'IN' },
  { code: '+1', country: 'US' },
  { code: '+44', country: 'UK' },
  { code: '+971', country: 'UAE' },
  { code: '+65', country: 'SG' },
  { code: '+61', country: 'AU' },
];

const STUDENT_INTERESTS = [
  { id: 'science', label: '🔬 Science (PCM/PCB)' },
  { id: 'commerce', label: '📊 Commerce & FinTech' },
  { id: 'diploma', label: '⚙️ Polytechnic Diploma' },
  { id: 'paramedical', label: '🩺 Paramedical & Health' },
  { id: 'iti', label: '🛠️ ITI Technical Trades' },
  { id: 'vocational', label: '💼 Vocational Careers' },
];

export const Login: React.FC<LoginProps> = ({ onNavigate, initialMode = 'login' }) => {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);

  const { login, register } = useAuth();

  const cleanedDigits = phone.replace(/\D/g, '').replace(/^0+/, '');
  const fullPhoneNumber = cleanedDigits ? `${countryCode}${cleanedDigits}` : '';

  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: '', color: '#e2e8f0' };
    let s = 0;
    if (pass.length >= 6) s++;
    if (pass.length >= 8) s++;
    if (/[A-Z]/.test(pass) && /[0-9]/.test(pass)) s++;
    if (/[^A-Za-z0-9]/.test(pass)) s++;
    if (s <= 1) return { score: 33, label: 'Weak', color: '#ef4444' };
    if (s === 2) return { score: 66, label: 'Fair', color: '#f59e0b' };
    return { score: 100, label: 'Strong', color: '#22c55e' };
  };
  const passStrength = getPasswordStrength(password);

  /* ─── Main Form Submit ────────────── */
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      if (isLogin) {
        await login(email.trim(), password);
        setSuccessMsg('Welcome back! Loading your career dashboard...');
        setTimeout(() => {
          onNavigate('dashboard');
        }, 350);
      } else {
        if (!name.trim()) {
          setErrorMsg('Please enter your full name.');
          setSubmitting(false);
          return;
        }
        await register(name.trim(), email.trim(), password, fullPhoneNumber || undefined);
        setSuccessMsg('Account created successfully! Welcome to U THINK.');
        setTimeout(() => {
          onNavigate('dashboard');
        }, 350);
      }
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.error ||
        err.message ||
        'Authentication failed. Please check your credentials.'
      );
    } finally {
      setSubmitting(false);
    }
  };


  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50/60 via-white to-blue-100/40 flex items-center justify-center p-3 sm:p-6 lg:p-10 font-sans relative overflow-hidden">
      
      {/* Decorative Blue Ambient Lighting Orbs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/2 -right-32 w-96 h-96 bg-indigo-400/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-sky-300/20 rounded-full blur-3xl pointer-events-none" />

      {/* Main Student Portal Card */}
      <div className="w-full max-w-5xl bg-white rounded-3xl sm:rounded-[32px] shadow-2xl shadow-blue-900/10 border border-blue-100 overflow-hidden grid grid-cols-1 lg:grid-cols-12 relative z-10">
        
        {/* ════════ LEFT BRAND / STUDENT SHOWCASE PANEL (5/12) ════════ */}
        <div className="lg:col-span-5 bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-950 p-8 sm:p-10 text-white flex flex-col justify-between relative overflow-hidden">
          
          {/* Subtle Grid Pattern Background */}
          <div
            className="absolute inset-0 opacity-10 pointer-events-none"
            style={{
              backgroundImage: 'radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
          <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-blue-500/20 rounded-full blur-2xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            
            {/* Header Badge & Logo */}
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 flex items-center justify-center shadow-lg shadow-blue-950/30">
                <BrainCircuit className="w-6 h-6 text-blue-200" />
              </div>
              <div>
                <span className="text-xl font-black text-white tracking-tight flex items-center gap-1.5">
                  U THINK
                  <span className="bg-blue-400/30 text-blue-100 text-[10px] font-bold px-2 py-0.5 rounded-full border border-blue-300/30 uppercase tracking-wider">
                    Student Portal
                  </span>
                </span>
                <p className="text-[11px] text-blue-200/90 font-medium">AI-Based Personalized Career Guidance</p>
              </div>
            </div>

            {/* Motivational Student Heading */}
            <div className="space-y-2 pt-2">
              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight tracking-tight">
                Unlock your verified <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 via-sky-200 to-white">career roadmap.</span>
              </h2>
              <p className="text-xs sm:text-sm text-blue-100/85 leading-relaxed font-medium">
                Make confident decisions with AI-Based Personalized Career Guidance across intermediate streams, polytechnic diplomas, paramedical, ITI trades, and university degrees.
              </p>
            </div>

            {/* Student Pathway Explorer Badges */}
            <div className="space-y-2 pt-2">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-200/80 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-300" /> What You Explore Inside:
              </span>
              <div className="grid grid-cols-2 gap-2 text-[11px] font-bold">
                {STUDENT_INTERESTS.slice(0, 4).map((item) => (
                  <div key={item.id} className="bg-white/10 backdrop-blur-xs border border-white/15 rounded-xl px-2.5 py-2 text-white/95 flex items-center gap-1.5 truncate">
                    <span className="truncate">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Student Benefits Highlights */}
            <div className="space-y-2.5 pt-1">
              {[
                {
                  icon: <GraduationCap className="w-4 h-4 text-sky-300" />,
                  title: 'Curated 10th & 12th Pathways',
                  desc: 'Side-by-side stream comparisons & subject breakdowns',
                },
                {
                  icon: <Target className="w-4 h-4 text-emerald-300" />,
                  title: 'AI Career Counselor & Roadmaps',
                  desc: 'Interactive step-by-step career progressions',
                },
                {
                  icon: <ShieldCheck className="w-4 h-4 text-blue-300" />,
                  title: 'Govt Job & Exam Notifications',
                  desc: 'Verified application alerts & eligibility cutoffs',
                },
              ].map((f, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-xs"
                >
                  <div className="p-1.5 rounded-xl bg-white/15 shrink-0 mt-0.5">
                    {f.icon}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white">{f.title}</h4>
                    <p className="text-[11px] text-blue-200/80 font-normal">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>

          </div>

          {/* Footer inside Left Panel */}
          <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between text-[11px] text-blue-200 relative z-10">
            <span>© {new Date().getFullYear()} U THINK India</span>
            <span className="flex items-center gap-1 font-bold text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              Live &amp; Verified
            </span>
          </div>

        </div>

        {/* ════════ RIGHT FORM PANEL (7/12) ════════ */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between bg-white text-left">
          
          <div>
            
            {/* Top Switcher Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              
              {/* Sign In vs Create Account Pills */}
              <div className="inline-flex p-1.5 bg-blue-50/80 rounded-2xl border border-blue-100/80 shadow-xs">
                <button
                  id="btn-switch-signin"
                  type="button"
                  onClick={() => {
                    setIsLogin(true);
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className={`px-5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    isLogin
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20'
                      : 'text-slate-600 hover:text-blue-700'
                  }`}
                >
                  Student Sign In
                </button>
                <button
                  id="btn-switch-signup"
                  type="button"
                  onClick={() => {
                    setIsLogin(false);
                    setErrorMsg('');
                    setSuccessMsg('');
                  }}
                  className={`px-5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer ${
                    !isLogin
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20'
                      : 'text-slate-600 hover:text-blue-700'
                  }`}
                >
                  Create Account
                </button>
              </div>
            </div>

            {/* Title & Subheading */}
            <div className="mb-6 space-y-1">
              <h3 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {isLogin ? (
                  <>Welcome Back, <span className="text-blue-600">Student!</span> 👋</>
                ) : (
                  <>Start Your <span className="text-blue-600">Career Journey</span> 🚀</>
                )}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                {isLogin
                  ? 'Enter your student credentials to continue where you left off.'
                  : 'Create a free student profile to save pathways and track exams.'}
              </p>
            </div>

            {/* Error & Success Feedback Alerts */}
            {errorMsg && (
              <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs px-4 py-3 rounded-2xl flex items-center gap-2.5 animate-fadeIn font-semibold">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-2xl flex items-center gap-2.5 animate-fadeIn font-semibold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Interactive Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              
              {/* Full Name (Sign Up Only) */}
              {!isLogin && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Student Full Name
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                      <UserIcon className="w-4 h-4 text-slate-400" />
                    </div>
                    <input
                      id="input-student-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      required={!isLogin}
                      className="w-full pl-10 pr-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold text-slate-800 bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                    />
                  </div>
                </div>
              )}

              {/* Email / Username */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  {isLogin ? 'Email Address or Mobile' : 'Email Address'}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Mail className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    id="input-student-email"
                    type="text"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={isLogin ? 'student@uthink.edu or 9876543210' : 'student@uthink.edu'}
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold text-slate-800 bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                  />
                </div>
              </div>

              {/* Mobile Number (Optional for Sign Up) */}
              {!isLogin && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Mobile Number <span className="text-slate-400 font-normal lowercase">(optional)</span>
                  </label>
                  <div className="flex gap-2">
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="bg-slate-50 border border-slate-200 rounded-2xl px-3 py-3 text-xs font-bold text-slate-800 outline-none cursor-pointer focus:border-blue-600"
                    >
                      {COUNTRY_CODES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code} ({c.country})
                        </option>
                      ))}
                    </select>
                    <div className="relative flex-1">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Phone className="w-4 h-4 text-slate-400" />
                      </div>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9876543210"
                        className="w-full pl-10 pr-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold font-mono text-slate-800 bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Password */}
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Password
                  </label>
                  {isLogin && (
                    <button
                      id="btn-forgot-password"
                      type="button"
                      onClick={() => setShowForgotPasswordModal(true)}
                      className="text-[11px] text-blue-600 hover:text-blue-800 font-bold cursor-pointer hover:underline"
                    >
                      Forgot Password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Lock className="w-4 h-4 text-slate-400" />
                  </div>
                  <input
                    id="input-student-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    className="w-full pl-10 pr-10 py-3 rounded-2xl text-xs sm:text-sm font-semibold font-mono text-slate-800 bg-slate-50/80 hover:bg-white focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password Strength Indicator (Signup) */}
                {!isLogin && password && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${passStrength.score}%`, background: passStrength.color }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-semibold text-slate-400">
                      <span>Password Strength: <strong style={{ color: passStrength.color }}>{passStrength.label}</strong></span>
                      <span>Min 6 characters</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit CTA Button */}
              <button
                id="btn-submit-auth"
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-sm py-3.5 px-6 rounded-2xl transition-all shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer mt-5 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Validating credentials...</span>
                  </>
                ) : isLogin ? (
                  <>
                    <span>Sign In to Student Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <span>Create Free Student Profile</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

            </form>

            {/* Bottom Toggle switch */}
            <div className="mt-6 text-center text-xs font-semibold text-slate-500">
              {isLogin ? (
                <p>
                  First time visiting U THINK?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsLogin(false);
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                    className="text-blue-600 hover:text-blue-800 font-extrabold hover:underline cursor-pointer"
                  >
                    Create a free student profile
                  </button>
                </p>
              ) : (
                <p>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setIsLogin(true);
                      setErrorMsg('');
                      setSuccessMsg('');
                    }}
                    className="text-blue-600 hover:text-blue-800 font-extrabold hover:underline cursor-pointer"
                  >
                    Sign in here
                  </button>
                </p>
              )}
            </div>

          </div>

          {/* Privacy note */}
          <div className="mt-6 pt-4 border-t border-slate-100 text-center text-[11px] text-slate-400 font-medium">
            🔒 By continuing, you agree to U THINK's Student Career Privacy Charter &amp; Guidance Terms.
          </div>

        </div>

      </div>

      {/* Forgot Password Reset Modal */}
      <ForgotPasswordModal
        isOpen={showForgotPasswordModal}
        onClose={() => setShowForgotPasswordModal(false)}
        initialIdentifier={email.trim()}
        onSuccessRedirect={() => {
          onNavigate('dashboard');
        }}
      />

    </div>
  );
};

