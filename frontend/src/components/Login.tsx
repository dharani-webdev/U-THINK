import React, { useState } from 'react';
import { Mail, Lock, BrainCircuit, User as UserIcon, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface LoginProps {
  onNavigate: (tab: string) => void;
  initialMode?: 'login' | 'signup';
}

export const Login: React.FC<LoginProps> = ({ onNavigate, initialMode = 'login' }) => {
  const [isLogin, setIsLogin] = useState(initialMode === 'login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const { login, register, currentUser } = useAuth();

  // Navigation after login is handled by the parent LoginPage component in App.tsx
  // which redirects to /profile-setup or /dashboard based on profileComplete

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      if (isLogin) {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      onNavigate('dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 flex flex-col justify-center items-center p-4">
      
      {/* Top Logo Section */}
      <div className="flex flex-col items-center mb-10">
        <div className="bg-blue-600 p-3.5 rounded-2xl mb-5 shadow-sm">
          <BrainCircuit className="w-9 h-9 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-blue-700 tracking-tight mb-2">U THINK</h1>
        <p className="text-[15px] text-slate-700 font-medium">Empowering Your Career Journey</p>
      </div>

      {/* Main Login Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-[0_2px_8px_rgba(0,0,0,0.04)] w-full max-w-[420px] p-8">
        
        <h2 className="text-2xl font-bold text-slate-900 mb-1.5 tracking-tight">
          {isLogin ? 'Welcome Back' : 'Create an Account'}
        </h2>
        <p className="text-[15px] text-slate-600 mb-6 font-normal">
          {isLogin ? 'Sign in to continue your path' : 'Sign up to start your journey'}
        </p>

        {errorMsg && (
          <div className="mb-5 bg-red-50 border border-red-200 text-red-700 text-xs font-semibold px-4 py-3 rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {!isLogin && (
            <div className="space-y-1.5">
              <label className="text-[13px] font-semibold text-slate-700">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <UserIcon className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors text-slate-700 placeholder-slate-500"
                  required={!isLogin}
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[13px] font-semibold text-slate-700">Email Address</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-11 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors text-slate-700 placeholder-slate-500"
                required
              />
            </div>
          </div>
          
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[13px] font-semibold text-slate-700">Password</label>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-slate-400" />
              </div>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-12 py-3 bg-white border border-slate-300 rounded-xl text-[15px] focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors text-slate-700 font-medium placeholder-slate-500 tracking-widest"
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#2563EB] hover:bg-blue-700 text-white font-medium py-3 rounded-xl transition-colors shadow-sm text-[16px] mt-3 cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'Please wait...' : isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm font-medium text-slate-600">
          {isLogin ? (
            <>Don't have an account? <button type="button" onClick={() => { setIsLogin(false); setErrorMsg(''); }} className="text-blue-600 hover:text-blue-700 hover:underline cursor-pointer font-bold">Sign up for free</button></>
          ) : (
            <>Already have an account? <button type="button" onClick={() => { setIsLogin(true); setErrorMsg(''); }} className="text-blue-600 hover:text-blue-700 hover:underline cursor-pointer font-bold">Sign in</button></>
          )}
        </p>

      </div>
      
      <div className="mt-10 flex gap-6 text-xs font-semibold text-slate-500">
        <a href="#" className="hover:text-slate-800 transition-colors">Privacy Policy</a>
        <a href="#" className="hover:text-slate-800 transition-colors">Terms of Service</a>
      </div>
    </div>
  );
};
