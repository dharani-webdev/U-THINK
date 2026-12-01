import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Lock,
  Mail,
  KeyRound,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Eye,
  EyeOff,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccessRedirect?: () => void;
  initialIdentifier?: string;
}

export const ForgotPasswordModal: React.FC<ForgotPasswordModalProps> = ({
  isOpen,
  onClose,
  onSuccessRedirect,
  initialIdentifier = '',
}) => {
  const { forgotPassword, verifyResetOtp, resetPassword } = useAuth();

  // Step: 1 = Email/Phone input, 2 = Enter OTP, 3 = New Password, 4 = Success
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Form states
  const [identifier, setIdentifier] = useState(initialIdentifier);
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Feedback & Loading
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  const [emailConfigured, setEmailConfigured] = useState(true);

  // Resend cooldown timer
  const [countdown, setCountdown] = useState(0);

  // Refs for 6-digit OTP input boxes
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setIdentifier(initialIdentifier || '');
      setOtpDigits(['', '', '', '', '', '']);
      setNewPassword('');
      setConfirmPassword('');
      setErrorMsg('');
      setSuccessMsg('');
      setWhatsappUrl(null);
      setEmailSent(false);
      setEmailConfigured(true);
      setCountdown(0);
    }
  }, [isOpen, initialIdentifier]);

  // Handle countdown timer for resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  if (!isOpen) return null;

  /* ── Password strength evaluator ── */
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
  const passStrength = getPasswordStrength(newPassword);

  /* ── Step 1: Send Reset OTP ── */
  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!identifier.trim()) {
      setErrorMsg('Please enter your registered email or phone number.');
      return;
    }

    setErrorMsg('');
    setLoading(true);

    try {
      const res = await forgotPassword(identifier.trim());
      setSuccessMsg(res.message || 'Verification code sent to your email.');
      if (res.whatsappUrl) {
        setWhatsappUrl(res.whatsappUrl);
      }
      setEmailSent(Boolean(res.emailSent));
      setEmailConfigured(res.emailConfigured ?? true);
      setStep(2);
      setCountdown(45);
      // Focus first OTP box
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 150);
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.error ||
        err.message ||
        'Could not find account. Please verify your email or phone.'
      );
    } finally {
      setLoading(false);
    }
  };

  /* ── OTP Input Navigation & Paste ── */
  const handleOtpChange = (index: number, val: string) => {
    const clean = val.replace(/\D/g, '');
    const newDigits = [...otpDigits];

    if (!clean) {
      newDigits[index] = '';
      setOtpDigits(newDigits);
      return;
    }

    // Single digit entry
    newDigits[index] = clean.slice(-1);
    setOtpDigits(newDigits);

    // Auto-advance
    if (index < 5 && clean) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const newDigits = [...otpDigits];
    for (let i = 0; i < 6; i++) {
      newDigits[i] = pasted[i] || '';
    }
    setOtpDigits(newDigits);

    const nextIndex = Math.min(pasted.length, 5);
    inputRefs.current[nextIndex]?.focus();
  };

  /* ── Step 2: Verify OTP ── */
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = otpDigits.join('');
    if (code.length < 6) {
      setErrorMsg('Please enter the complete 6-digit verification code.');
      return;
    }

    setErrorMsg('');
    setLoading(true);

    try {
      await verifyResetOtp(identifier.trim(), code);
      setErrorMsg('');
      setSuccessMsg('Code verified! Please create your new password.');
      setStep(3);
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.error ||
        err.message ||
        'Invalid or expired verification code.'
      );
    } finally {
      setLoading(false);
    }
  };

  /* ── Step 3: Set New Password ── */
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please re-enter.');
      return;
    }

    setErrorMsg('');
    setLoading(true);

    try {
      const code = otpDigits.join('');
      const res = await resetPassword(identifier.trim(), code, newPassword);
      setSuccessMsg(res.message || 'Password reset successfully!');
      setStep(4);

      // Auto redirect after 2 seconds
      setTimeout(() => {
        if (onSuccessRedirect) {
          onSuccessRedirect();
        }
        onClose();
      }, 1800);
    } catch (err: any) {
      setErrorMsg(
        err.response?.data?.error ||
        err.message ||
        'Failed to reset password. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden relative text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Decorative Header Accent */}
        <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 h-2 w-full" />

        <div className="p-6 sm:p-8">
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            className="absolute top-5 right-5 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 flex items-center justify-center transition-all cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Icon & Title */}
          <div className="flex items-center gap-3.5 mb-5">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center shadow-xs">
              {step === 4 ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 animate-bounce" />
              ) : step === 3 ? (
                <KeyRound className="w-6 h-6 text-blue-600" />
              ) : (
                <Lock className="w-6 h-6 text-blue-600" />
              )}
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">
                {step === 1 && 'Reset Your Password'}
                {step === 2 && 'Verify Your Identity'}
                {step === 3 && 'Create New Password'}
                {step === 4 && 'Password Reset Complete!'}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {step === 1 && 'Enter your registered email or phone to receive an OTP'}
                {step === 2 && 'Enter the 6-digit verification code sent to your account'}
                {step === 3 && 'Choose a strong new password for your student profile'}
                {step === 4 && 'Your credentials have been securely updated'}
              </p>
            </div>
          </div>

          {/* Stepper Pill Indicator */}
          {step < 4 && (
            <div className="flex items-center justify-between mb-6 px-1">
              {[
                { s: 1, label: 'Account' },
                { s: 2, label: 'Verify' },
                { s: 3, label: 'New Password' },
              ].map((item, idx) => (
                <React.Fragment key={item.s}>
                  <div className="flex items-center gap-1.5">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                        step === item.s
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/30'
                          : step > item.s
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {step > item.s ? '✓' : item.s}
                    </div>
                    <span
                      className={`text-[11px] font-bold ${
                        step === item.s
                          ? 'text-blue-700'
                          : step > item.s
                          ? 'text-emerald-700'
                          : 'text-slate-400'
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>
                  {idx < 2 && (
                    <div
                      className={`flex-1 h-0.5 mx-2 rounded-full transition-all ${
                        step > idx + 1 ? 'bg-emerald-500' : 'bg-slate-200'
                      }`}
                    />
                  )}
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Error Message Alert */}
          {errorMsg && (
            <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs px-3.5 py-2.5 rounded-2xl flex items-center gap-2 font-semibold animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Success Message Alert */}
          {successMsg && step < 4 && (
            <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-3.5 py-2.5 rounded-2xl flex items-center gap-2 font-semibold animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* ════════ STEP 1: Enter Email / Mobile ════════ */}
          {step === 1 && (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Registered Email or Mobile Number
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    id="input-forgot-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="student@uthink.edu or 9876543210"
                    required
                    autoFocus
                    className="w-full pl-10 pr-4 py-3 rounded-2xl text-xs sm:text-sm font-semibold text-slate-800 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                  />
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400 font-medium">
                  We will search your verified profile and send a 6-digit OTP code to verify your request.
                </p>
              </div>

              <button
                id="btn-send-reset-otp"
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs sm:text-sm py-3.5 px-6 rounded-2xl transition-all shadow-md shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Searching Account...</span>
                  </>
                ) : (
                  <>
                    <span>Send Verification Code</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ════════ STEP 2: Enter 6-digit OTP ════════ */}
          {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Enter 6-Digit Code
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setErrorMsg('');
                    }}
                    className="text-[11px] text-blue-600 hover:text-blue-800 font-bold hover:underline cursor-pointer flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3 h-3" /> Change
                  </button>
                </div>

                {/* 6 Individual Digit Boxes */}
                <div className="flex justify-between gap-2 sm:gap-2.5">
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        inputRefs.current[idx] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      onPaste={handleOtpPaste}
                      className="w-12 h-14 sm:w-13 sm:h-14 text-center text-lg sm:text-xl font-black font-mono text-slate-900 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-500/15 outline-none transition-all shadow-xs"
                    />
                  ))}
                </div>
              </div>

              {/* Real-Time Email Delivery Notice */}
              <div className="bg-blue-50 border border-blue-200/80 p-3.5 rounded-2xl flex items-start gap-2.5 text-xs font-semibold text-blue-900">
                <Mail className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div>
                  <p>
                    A 6-digit verification code has been sent to{' '}
                    <strong className="text-blue-950 font-bold">{identifier}</strong>.
                  </p>
                  <p className="text-[11px] text-blue-700/80 font-normal mt-0.5">
                    Open your email inbox (check Spam if needed) and enter the code below.
                  </p>
                </div>
              </div>

              {/* Direct WhatsApp link if available */}
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-bold py-2.5 px-3 rounded-2xl flex items-center justify-center gap-1.5 transition-all"
                >
                  <span>Open Code in WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}

              {/* Resend Action */}
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold pt-1">
                <span>Didn't receive the code?</span>
                <button
                  type="button"
                  disabled={countdown > 0 || loading}
                  onClick={() => handleRequestOtp()}
                  className={`font-bold transition-all cursor-pointer ${
                    countdown > 0 ? 'text-slate-400 cursor-not-allowed' : 'text-blue-600 hover:text-blue-800 hover:underline'
                  }`}
                >
                  {countdown > 0 ? `Resend in ${countdown}s` : 'Resend Code'}
                </button>
              </div>

              <button
                id="btn-verify-reset-otp"
                type="submit"
                disabled={loading || otpDigits.join('').length < 6}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs sm:text-sm py-3.5 px-6 rounded-2xl transition-all shadow-md shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Verifying Code...</span>
                  </>
                ) : (
                  <>
                    <span>Verify Code &amp; Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ════════ STEP 3: Create New Password ════════ */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="input-new-password"
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    autoFocus
                    className="w-full pl-10 pr-10 py-3 rounded-2xl text-xs sm:text-sm font-semibold font-mono text-slate-800 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Password strength indicator */}
                {newPassword && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${passStrength.score}%`, background: passStrength.color }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-semibold text-slate-400">
                      <span>
                        Strength: <strong style={{ color: passStrength.color }}>{passStrength.label}</strong>
                      </span>
                      <span>Min 6 characters</span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    id="input-confirm-password"
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    className="w-full pl-10 pr-10 py-3 rounded-2xl text-xs sm:text-sm font-semibold font-mono text-slate-800 bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 focus:border-blue-600 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPassword && confirmPassword === newPassword && (
                  <p className="text-[11px] text-emerald-600 font-bold mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Passwords match
                  </p>
                )}
              </div>

              <button
                id="btn-confirm-reset-password"
                type="submit"
                disabled={loading || newPassword.length < 6 || newPassword !== confirmPassword}
                className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-extrabold text-xs sm:text-sm py-3.5 px-6 rounded-2xl transition-all shadow-md shadow-blue-600/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <>
                    <span>Save New Password &amp; Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* ════════ STEP 4: Success State ════════ */}
          {step === 4 && (
            <div className="py-6 text-center space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full mx-auto flex items-center justify-center shadow-md shadow-emerald-500/20">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="text-lg font-black text-slate-900">Password Changed!</h4>
                <p className="text-xs text-slate-500 font-medium max-w-xs mx-auto">
                  You have been successfully authenticated with your new password. Returning you to the portal...
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (onSuccessRedirect) onSuccessRedirect();
                  onClose();
                }}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3 px-4 rounded-2xl transition-all shadow-xs cursor-pointer"
              >
                Continue Now
              </button>
            </div>
          )}

          {/* Bottom Cancel Button */}
          {step < 4 && (
            <div className="mt-5 pt-3 border-t border-slate-100 text-center">
              <button
                type="button"
                onClick={onClose}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                Back to Sign In
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
