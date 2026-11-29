import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useLanguage } from '../../context/LanguageContext';
import { ArrowRight, Check, Eye, EyeOff, ShieldCheck, ArrowLeft } from 'lucide-react';
import { RestaurantLogo } from '../common/RestaurantLogo';
import {
  isStrongPassword,
  PASSWORD_REQUIREMENTS,
} from '../../utils/passwordValidation';
import { requestPasswordReset, resetPassword, testBackend } from '../../API';

export const AuthPage = ({ onComplete }) => {
  const { login, verifyAdminOtp, resendAdminOtp, register } = useAuth();
  const { showToast } = useToast();
  const { language, setLanguage } = useLanguage();
  const isEnglish = language === 'en';

  const resetToken = new URLSearchParams(window.location.search).get('resetToken');
  const [authMode, setAuthMode] = useState(resetToken ? 'reset' : 'login');
  const [selectedRole, setSelectedRole] = useState('customer');
  const [showRegistrationPassword, setShowRegistrationPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [otpChallengeId, setOtpChallengeId] = useState('');
  const [otpEmailHint, setOtpEmailHint] = useState('');
  const [otpValue, setOtpValue] = useState('');
  const [otpSeconds, setOtpSeconds] = useState(300);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpResendSeconds, setOtpResendSeconds] = useState(30);
  const [isResendingOtp, setIsResendingOtp] = useState(false);

  const [registerData, setRegisterData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    password: '',
  });

  useEffect(() => {
    testBackend().catch((error) => {
      console.warn('Backend warm-up failed:', error.message);
    });
  }, []);

  useEffect(() => {
    if (authMode !== 'otp' || otpSeconds <= 0) return;

    const timer = window.setInterval(() => {
      setOtpSeconds((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [authMode, otpSeconds]);

  useEffect(() => {
    if (authMode !== 'otp' || otpResendSeconds <= 0) return;

    const timer = window.setInterval(() => {
      setOtpResendSeconds((seconds) => Math.max(0, seconds - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [authMode, otpResendSeconds]);

  const handleResendOtp = async () => {
    if (otpResendSeconds > 0 || isResendingOtp || !otpChallengeId) return;

    setIsResendingOtp(true);
    try {
      const result = await resendAdminOtp(otpChallengeId);

      if (!result.success) {
        showToast(result.message, 'error');
        if (result.message?.includes('30 seconds')) {
          setOtpResendSeconds(30);
        }
        return;
      }

      setOtpChallengeId(result.challengeId);
      setOtpEmailHint(result.emailHint || otpEmailHint);
      setOtpValue('');
      setOtpSeconds(300);
      setOtpResendSeconds(30);

      showToast(
        isEnglish ? 'A new security code has been sent.' : 'Namba mpya ya usalama imetumwa.',
        'success'
      );
    } finally {
      setIsResendingOtp(false);
    }
  };

  const formattedOtpTime = `${String(Math.floor(otpSeconds / 60)).padStart(2, '0')}:${String(otpSeconds % 60).padStart(2, '0')}`;

  const handleVerifyOtp = async (event) => {
    event.preventDefault();

    if (otpValue.length !== 6 || otpSeconds <= 0 || isVerifyingOtp) return;

    setIsVerifyingOtp(true);
    try {
      const result = await verifyAdminOtp(otpChallengeId, otpValue);

      if (!result.success) {
        showToast(
          result.message || (isEnglish ? 'Invalid verification code.' : 'Namba ya uthibitisho si sahihi.'),
          'error'
        );
        return;
      }

      showToast(
        isEnglish ? 'Admin verification successful!' : 'Uthibitishaji wa msimamizi umefanikiwa!',
        'success'
      );

      if (onComplete) onComplete(result.user?.role);
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleRoleChange = (role) => {
    setSelectedRole(role);
    setLoginIdentifier('');
    setLoginPassword('');
  };

  const handleForgotPasswordSubmit = async (event) => {
    event.preventDefault();

    try {
      await requestPasswordReset(resetEmail.trim());
      showToast(
        isEnglish
          ? 'If an account exists for that email, a password reset link has been sent.'
          : 'Kama akaunti ipo kwa barua pepe hiyo, kiungo cha kubadilisha nenosiri kimetumwa.',
        'success'
      );
      setAuthMode('login');
    } catch (error) {
      showToast(
        error.message || (isEnglish ? 'Could not send reset email.' : 'Imeshindikana kutuma barua pepe.'),
        'error'
      );
    }
  };

  const handleResetPasswordSubmit = async (event) => {
    event.preventDefault();

    if (!isStrongPassword(newPassword)) {
      showToast(
        isEnglish
          ? 'Password must have at least 8 characters, uppercase and lowercase letters, a number, and a special character.'
          : 'Nenosiri liwe na angalau herufi 8, herufi kubwa na ndogo, namba na alama maalum.',
        'error'
      );
      return;
    }

    if (newPassword !== confirmNewPassword) {
      showToast(
        isEnglish ? 'Passwords do not match.' : 'Manenosiri hayafanani.',
        'error'
      );
      return;
    }

    try {
      await resetPassword(resetToken, newPassword);
      sessionStorage.removeItem('holland_token');
      showToast(
        isEnglish
          ? 'Password updated. Please sign in with your new password.'
          : 'Nenosiri limebadilishwa. Tafadhali ingia kwa kutumia nenosiri jipya.',
        'success'
      );
      window.location.replace(window.location.pathname);
    } catch (error) {
      showToast(
        error.message || (isEnglish ? 'Could not reset password.' : 'Imeshindikana kubadilisha nenosiri.'),
        'error'
      );
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();

    if (isLoggingIn) return;

    if (!loginIdentifier || !loginPassword) {
      showToast(
        isEnglish ? 'Please fill in all sign-in details.' : 'Tafadhali jaza taarifa zote za kuingia.',
        'error'
      );
      return;
    }

    setIsLoggingIn(true);
    try {
      const result = await login(loginIdentifier, loginPassword, selectedRole);

      if (!result.success) {
        showToast(
          result.message || (isEnglish ? 'Incorrect email or password.' : 'Email au password si sahihi.'),
          'error'
        );
        return;
      }

      if (result.requiresOtp) {
        setOtpChallengeId(result.challengeId);
        setOtpEmailHint(result.emailHint || '');
        setOtpValue('');
        setOtpSeconds(300);
        setAuthMode('otp');
        return;
      }

      showToast(
        isEnglish ? 'Welcome to Holland Restaurant!' : 'Karibu Holland Restaurant!',
        'success'
      );

      if (onComplete) {
        onComplete(result.user?.role);
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();

    if (
      !registerData.fullName ||
      !registerData.email ||
      !registerData.phone ||
      !registerData.password
    ) {
      showToast(
        isEnglish
          ? 'Please fill in your name, email, phone number and password.'
          : 'Tafadhali jaza jina, barua pepe, namba ya simu na nenosiri.',
        'error'
      );
      return;
    }

    if (!isStrongPassword(registerData.password)) {
      showToast(
        isEnglish
          ? 'Password must have at least 8 characters, uppercase and lowercase letters, a number, and a special character.'
          : 'Nenosiri liwe na angalau herufi 8, herufi kubwa na ndogo, namba na alama maalum.',
        'error'
      );
      return;
    }

    const result = await register(registerData);

    if (!result.success) {
      showToast(
        result.message || (isEnglish ? 'Registration failed.' : 'Usajili umeshindikana.'),
        'error'
      );
      return;
    }

    showToast(
      isEnglish
        ? 'Registration completed successfully! You can now sign in.'
        : 'Usajili umekamilika vizuri! Sasa unaweza kuingia.',
      'success'
    );

    setLoginIdentifier(registerData.email);
    setLoginPassword(registerData.password);
    setAuthMode('login');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50/70 via-slate-50 to-orange-50/50 flex flex-col justify-center items-center p-4 sm:p-6">
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-xl shadow-slate-200/80 border border-slate-100 overflow-hidden">

        <div className="bg-gradient-to-r from-amber-600 via-amber-500 to-orange-600 p-6 text-white text-center relative">
          <select
            aria-label={isEnglish ? 'Language' : 'Lugha'}
            value={language}
            onChange={(event) => setLanguage(event.target.value)}
            className="absolute right-4 top-4 rounded-lg bg-white/15 border border-white/30 px-2 py-1 text-xs font-bold text-white outline-none"
          >
            <option value="sw" className="text-slate-900">Kiswahili</option>
            <option value="en" className="text-slate-900">English</option>
          </select>

          <RestaurantLogo className="w-16 h-16 mx-auto mb-3 border-2 border-amber-300 shadow-md" />

          <h1 className="text-xl sm:text-2xl font-black tracking-tight uppercase">
            {isEnglish ? 'Welcome to Holland Restaurant' : 'Karibu kwenye Mkahawa Wetu'}
          </h1>

          <p className="text-amber-100 font-bold text-lg mt-0.5 tracking-wide">
            HOLLAND RESTAURANT
          </p>

          <p className="text-xs text-amber-100/90 mt-2 font-medium">
            {isEnglish ? '* Please sign in to continue:' : '* Tafadhali ingia ili kuendelea:'}
          </p>
        </div>

        {!['forgot', 'reset', 'otp'].includes(authMode) && (
          <>
            <div className="flex items-center justify-center gap-2 mb-5">
              {[
                { role: 'customer', label: isEnglish ? 'Customer' : 'Mteja' },
                { role: 'admin', label: isEnglish ? 'Admin' : 'Msimamizi' },
                { role: 'delivery', label: isEnglish ? 'Delivery' : 'Mtoa huduma' },
              ].map(({ role, label }) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleChange(role)}
                  className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                    selectedRole === role
                      ? 'bg-amber-500 text-white shadow-md'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex items-center justify-center gap-3 mb-6">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${
                  authMode === 'login'
                    ? 'bg-amber-500 text-white shadow-md shadow-amber-500/25'
                    : 'text-slate-500 hover:text-slate-900 bg-slate-100'
                }`}
              >
                {isEnglish ? 'Sign In' : 'Ingia'}
              </button>

              <span className="text-xs font-semibold text-slate-400 uppercase">
                {isEnglish ? 'or' : 'au'}
              </span>

              <button
                type="button"
                onClick={() => setAuthMode('register')}
                className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all ${
                  authMode === 'register'
                    ? 'bg-amber-500 text-white shadow-md shadow-amber-500/25'
                    : 'text-slate-500 hover:text-slate-900 bg-slate-100'
                }`}
              >
                {isEnglish ? 'Register' : 'Jisajili'}
              </button>
            </div>
          </>
        )}

        {authMode === 'otp' && (
          <div className="relative overflow-hidden bg-slate-950 text-white p-6 sm:p-8 animate-in fade-in duration-500">
            <div className="absolute -top-24 -right-20 w-56 h-56 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-20 w-56 h-56 rounded-full bg-cyan-400/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 text-center">
              <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl border border-cyan-400/30 bg-cyan-400/10 shadow-lg shadow-cyan-500/10">
                <ShieldCheck className="h-10 w-10 text-cyan-300" />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
                HOLLAND SECURITY
              </p>
              <h2 className="mt-3 text-2xl font-black tracking-tight">
                {isEnglish ? 'Verify your identity' : 'Thibitisha utambulisho wako'}
              </h2>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-300">
                {isEnglish
                  ? 'We sent a 6-digit security code to your administrator email.'
                  : 'Tumetuma namba ya usalama yenye tarakimu 6 kwenye barua pepe ya msimamizi.'}
              </p>

              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-cyan-200">
                <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-400" />
                {otpEmailHint}
              </div>

              <form onSubmit={handleVerifyOtp} className="mt-8">
                <label htmlFor="admin-login-otp" className="mb-3 block text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                  {isEnglish ? 'Enter verification code' : 'Weka namba ya uthibitisho'}
                </label>

                <input
                  id="admin-login-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={otpValue}
                  onChange={(event) => setOtpValue(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="••••••"
                  required
                  className="mx-auto block w-full max-w-xs rounded-2xl border border-slate-700 bg-slate-900 px-4 py-4 text-center font-mono text-3xl font-black tracking-[0.55em] text-cyan-200 outline-none transition-all duration-300 placeholder:text-slate-600 focus:border-cyan-400 focus:ring-4 focus:ring-cyan-400/10"
                />

                <div className="mt-5 flex items-center justify-center gap-2 text-sm">
                  <span className="text-slate-400">
                    {isEnglish ? 'Code expires in' : 'Muda wa namba kuisha'}
                  </span>
                  <span className={`font-mono font-bold ${otpSeconds <= 30 ? 'text-rose-400' : 'text-cyan-300'}`}>
                    {formattedOtpTime}
                  </span>
                </div>

                {otpSeconds <= 0 && (
                  <p className="mt-3 text-sm font-semibold text-rose-400">
                    {isEnglish ? 'Code expired. Return to sign in and request a new code.' : 'Muda umeisha. Rudi kwenye login uombe namba mpya.'}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={otpValue.length !== 6 || otpSeconds <= 0 || isVerifyingOtp}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-cyan-500 px-6 py-4 text-base font-black text-slate-950 shadow-lg shadow-cyan-500/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-cyan-400 hover:shadow-cyan-400/30 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0"
                >
                  {isVerifyingOtp
                    ? (isEnglish ? 'Verifying...' : 'Inathibitisha...')
                    : (isEnglish ? 'Verify & Continue' : 'Thibitisha na Endelea')}
                  {!isVerifyingOtp && <ArrowRight className="h-5 w-5" />}
                </button>
              </form>

              <button
                type="button"
                onClick={handleResendOtp}
                disabled={otpResendSeconds > 0 || isResendingOtp}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-cyan-400/30 px-5 py-3 text-sm font-bold text-cyan-200 transition-all duration-300 hover:border-cyan-300 hover:bg-cyan-400/10 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isResendingOtp
                  ? (isEnglish ? 'Sending new code...' : 'Inatuma namba mpya...')
                  : otpResendSeconds > 0
                    ? (isEnglish
                        ? `Resend code in ${otpResendSeconds}s`
                        : `Tuma tena baada ya sekunde ${otpResendSeconds}`)
                    : (isEnglish ? 'Resend Code' : 'Tuma Namba Tena')}
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setOtpValue('');
                  setOtpChallengeId('');
                  setOtpSeconds(300);
                }}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-400 transition-colors hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                {isEnglish ? 'Back to sign in' : 'Rudi kwenye login'}
              </button>

              <p className="mt-6 text-xs leading-5 text-slate-500">
                {isEnglish
                  ? 'Never share your verification code with anyone.'
                  : 'Usimpe mtu mwingine namba yako ya uthibitisho.'}
              </p>
            </div>
          </div>
        )}

        {authMode === 'login' && (
          <form onSubmit={handleLoginSubmit} autoComplete="off" className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isEnglish ? 'Email or Phone no:' : 'Barua pepe au namba ya simu:'}
              </label>
              <input
                type="text"
                name="account-identifier"
                autoComplete="off"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                placeholder="Phone number or email"
                required
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                {isEnglish ? 'Password:' : 'Nenosiri:'}
              </label>
              <input
                type="password"
                name="account-password"
                autoComplete="new-password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 font-medium placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-amber-500 hover:bg-amber-600 active:scale-[0.99] text-white font-bold text-base shadow-lg shadow-amber-500/25 transition-all flex items-center justify-center gap-2"
            >
              <span>
                {isLoggingIn
                  ? (isEnglish ? 'Connecting...' : 'Inaunganisha...')
                  : (isEnglish ? 'Sign In' : 'Ingia')}
              </span>
              {!isLoggingIn && <ArrowRight className="w-4 h-4" />}
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={() => setAuthMode('forgot')}
                className="text-xs font-semibold text-amber-700 hover:underline"
              >
                {isEnglish ? 'Forgot password?' : 'Umesahau nenosiri?'}
              </button>
            </div>
          </form>
        )}

        {authMode === 'forgot' && (
          <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
            <h2 className="text-lg font-bold text-slate-800">
              {isEnglish ? 'Reset your password' : 'Badilisha nenosiri lako'}
            </h2>

            <p className="text-sm text-slate-600">
              {isEnglish
                ? 'Enter the email address linked to your account and we will send you a reset link.'
                : 'Weka barua pepe ya akaunti yako, tutakutumia kiungo cha kubadilisha nenosiri.'}
            </p>

            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
              {isEnglish ? 'Email address' : 'Barua pepe'}
              <input
                type="email"
                value={resetEmail}
                onChange={(event) => setResetEmail(event.target.value)}
                autoComplete="email"
                required
                className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold"
            >
              {isEnglish ? 'Send reset link' : 'Tuma kiungo'}
            </button>

            <button
              type="button"
              onClick={() => setAuthMode('login')}
              className="w-full text-sm font-semibold text-amber-700 hover:underline"
            >
              {isEnglish ? 'Back to sign in' : 'Rudi kwenye kuingia'}
            </button>
          </form>
        )}

        {authMode === 'reset' && (
          <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
            <h2 className="text-lg font-bold text-slate-800">
              {isEnglish ? 'Choose a new password' : 'Weka nenosiri jipya'}
            </h2>

            <label className="block text-xs font-bold text-slate-700">
              {isEnglish ? 'New password' : 'Nenosiri jipya'}
              <input
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                autoComplete="new-password"
                required
                className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>

            <label className="block text-xs font-bold text-slate-700">
              {isEnglish ? 'Confirm new password' : 'Thibitisha nenosiri jipya'}
              <input
                type="password"
                value={confirmNewPassword}
                onChange={(event) => setConfirmNewPassword(event.target.value)}
                autoComplete="new-password"
                required
                className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </label>

            <p className="text-xs text-slate-500">
              {isEnglish
                ? 'Use at least 8 characters, uppercase and lowercase letters, a number, and a symbol.'
                : 'Tumia angalau herufi 8, herufi kubwa na ndogo, namba na alama maalum.'}
            </p>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold"
            >
              {isEnglish ? 'Update password' : 'Badilisha nenosiri'}
            </button>
          </form>
        )}

        {authMode === 'register' && (
          <form onSubmit={handleRegisterSubmit} autoComplete="off" className="space-y-3.5">
            <h2 className="text-sm font-bold text-slate-800 border-b border-slate-100 pb-2">
              {isEnglish ? 'Register a New Account' : 'Jisajili Akaunti Mpya'}
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isEnglish ? 'Full Name:' : 'Jina Kamili:'}
              </label>
              <input
                type="text"
                value={registerData.fullName}
                onChange={(e) => setRegisterData({ ...registerData, fullName: e.target.value })}
                placeholder={isEnglish ? 'Enter your full name' : 'Weka jina lako kamili'}
                required
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isEnglish ? 'Email:' : 'Barua Pepe:'}
              </label>
              <input
                type="email"
                value={registerData.email}
                onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                placeholder="example@email.com"
                required
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isEnglish ? 'Phone:' : 'Namba ya Simu:'}
              </label>
              <input
                type="tel"
                value={registerData.phone}
                onChange={(e) => setRegisterData({ ...registerData, phone: e.target.value })}
                placeholder="+255 657281070"
                required
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isEnglish ? 'Address:' : 'Anuani:'}
              </label>
              <input
                type="text"
                value={registerData.address}
                onChange={(e) => setRegisterData({ ...registerData, address: e.target.value })}
                placeholder={isEnglish ? 'Enter your address' : 'Weka anuani yako'}
                required
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {isEnglish ? 'Password:' : 'Nenosiri:'}
              </label>

              <div className="relative">
                <input
                  type={showRegistrationPassword ? 'text' : 'password'}
                  name="registration-password"
                  value={registerData.password}
                  onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                  placeholder={isEnglish ? 'Create a strong password' : 'Tengeneza nenosiri imara'}
                  required
                  autoComplete="new-password"
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 pr-12 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                />

                <button
                  type="button"
                  onClick={() => setShowRegistrationPassword((visible) => !visible)}
                  aria-label={showRegistrationPassword
                    ? (isEnglish ? 'Hide password' : 'Ficha nenosiri')
                    : (isEnglish ? 'Show password' : 'Onyesha nenosiri')}
                  aria-pressed={showRegistrationPassword}
                  className="absolute inset-y-0 right-3 flex items-center text-slate-500 hover:text-slate-800"
                >
                  {showRegistrationPassword
                    ? <EyeOff className="h-5 w-5" />
                    : <Eye className="h-5 w-5" />}
                </button>
              </div>

              <ul className="mt-2 grid grid-cols-1 gap-1 text-xs sm:grid-cols-2">
                {PASSWORD_REQUIREMENTS.map(({ key, test, sw, en }) => {
                  const passed = test(registerData.password);
                  return (
                    <li
                      key={key}
                      className={passed ? 'text-emerald-700' : 'text-slate-500'}
                    >
                      {passed ? '✓' : '○'} {isEnglish ? en : sw}
                    </li>
                  );
                })}
              </ul>
            </div>

            <button
              type="submit"
              className="w-full mt-3 py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-sm shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2"
            >
              <span>{isEnglish ? 'Submit' : 'Jisajili'}</span>
              <Check className="w-4 h-4" />
            </button>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setAuthMode('login')}
                className="text-xs text-amber-600 font-semibold hover:underline"
              >
                {isEnglish
                  ? 'Already have an account? Back to Login'
                  : 'Tayari una akaunti? Rudi kwenye kuingia'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
