'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  type ConfirmationResult,
} from 'firebase/auth';
import { firebaseAuth } from '@/lib/firebase-client';
import { useTurfArena } from '@/context/TurfArenaContext';

function toE164(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return `+${digits}`;
  return digits ? `+${digits}` : '';
}

export const AuthModal: React.FC = () => {
  const {
    user,
    authModalOpen,
    setAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    devOtpPreview,
    login,
    signup,
    sendOtp,
    verifyOtp,
    verifyFirebasePhoneToken,
    showToast,
  } = useTurfArena();

  const [identifier, setIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState<'Madurai' | 'Bengaluru'>('Madurai');
  const [signupPassword, setSignupPassword] = useState('');

  const [otpCode, setOtpCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [firebaseSmsNotice, setFirebaseSmsNotice] = useState<string | null>(null);
  const [firebaseSmsSent, setFirebaseSmsSent] = useState(false);

  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
  const confirmationRef = useRef<ConfirmationResult | null>(null);
  const autoTriggeredPhoneRef = useRef<string | null>(null);

  const triggerFirebaseSmsOtp = async (targetPhone: string) => {
    const e164 = toE164(targetPhone);
    if (!e164) return;
    setFirebaseSmsNotice(null);
    try {
      if (recaptchaRef.current) {
        try {
          recaptchaRef.current.clear();
        } catch {}
        recaptchaRef.current = null;
      }
      const container = document.getElementById('firebase-recaptcha-container');
      if (!container) return;

      const verifier = new RecaptchaVerifier(firebaseAuth, 'firebase-recaptcha-container', {
        size: 'invisible',
      });
      recaptchaRef.current = verifier;

      const confirmation = await signInWithPhoneNumber(firebaseAuth, e164, verifier);
      confirmationRef.current = confirmation;
      setFirebaseSmsSent(true);
      showToast(`Firebase SMS OTP sent to ${e164}`, 'sms');
    } catch (err: any) {
      confirmationRef.current = null;
      setFirebaseSmsSent(false);
      const code = err?.code || '';
      if (code === 'auth/billing-not-enabled') {
        setFirebaseSmsNotice(
          'Firebase SMS requires Blaze billing in Firebase Console (truff-madurai). Using local OTP fallback below.'
        );
      } else if (code === 'auth/operation-not-allowed') {
        setFirebaseSmsNotice(
          'Enable "Phone" Sign-in provider in Firebase Console → Authentication. Using local OTP fallback below.'
        );
      } else if (code === 'auth/unauthorized-domain') {
        setFirebaseSmsNotice(
          'Add this domain to Firebase Console → Authentication → Authorized domains. Using local OTP fallback below.'
        );
      } else {
        setFirebaseSmsNotice(
          `Firebase SMS unavailable (${code || err?.message || 'check Firebase Console'}). Using local OTP fallback below.`
        );
      }
    }
  };

  useEffect(() => {
    if (!authModalOpen) {
      autoTriggeredPhoneRef.current = null;
      confirmationRef.current = null;
      setFirebaseSmsSent(false);
      setFirebaseSmsNotice(null);
      return;
    }
    if (authModalMode === 'otp' && user?.phone && autoTriggeredPhoneRef.current !== user.phone) {
      autoTriggeredPhoneRef.current = user.phone;
      const timer = window.setTimeout(() => {
        void triggerFirebaseSmsOtp(user.phone);
      }, 150);
      return () => window.clearTimeout(timer);
    }
  }, [authModalOpen, authModalMode, user?.phone]);

  if (!authModalOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    const res = await login(identifier, loginPassword);
    setSubmitting(false);
    if (!res.ok) setErrorMsg(res.error || 'Sign in failed');
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    const res = await signup({ name, email, phone, password: signupPassword, city });
    setSubmitting(false);
    if (!res.ok) setErrorMsg(res.error || 'Sign up failed');
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      if (confirmationRef.current) {
        const cred = await confirmationRef.current.confirm(otpCode);
        const idToken = await cred.user.getIdToken();
        const res = await verifyFirebasePhoneToken(idToken);
        setSubmitting(false);
        if (!res.ok) setErrorMsg(res.error || 'Firebase verification failed');
        return;
      }
      const res = await verifyOtp(otpCode);
      setSubmitting(false);
      if (!res.ok) setErrorMsg(res.error || 'Invalid OTP');
    } catch (err: any) {
      setSubmitting(false);
      setErrorMsg(
        err?.code === 'auth/invalid-verification-code'
          ? 'Incorrect SMS OTP code. Please check and try again.'
          : err?.message || 'OTP verification failed'
      );
    }
  };

  const handleResendOtp = async () => {
    setErrorMsg('');
    setSubmitting(true);
    await sendOtp(user?.phone);
    if (user?.phone) {
      await triggerFirebaseSmsOtp(user.phone);
    }
    setSubmitting(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Account Authentication"
      onClick={() => setAuthModalOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white shadow-2xl border border-amber-900/10 p-6 flex flex-col gap-4 fade-in-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div id="firebase-recaptcha-container" />

        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-widest text-[#B45309] font-extrabold">
              Turf Arena Member Access
            </span>
            <h3 className="text-[22px] font-extrabold text-[#064E3B] leading-tight">
              {authModalMode === 'login'
                ? 'Sign In to Book'
                : authModalMode === 'signup'
                ? 'Create Player Account'
                : 'Verify Mobile via OTP'}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="p-1.5 rounded-xl text-[#6d7770] hover:text-[#141e18] hover:bg-[#f7f5f2]"
            aria-label="Close"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        {/* Mode Switcher */}
        {authModalMode !== 'otp' && (
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F4EFEA]">
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('login');
                setErrorMsg('');
              }}
              className={`py-2 rounded-lg text-[13px] font-bold transition-all ${
                authModalMode === 'login'
                  ? 'bg-[#064E3B] text-white shadow-sm'
                  : 'text-[#3d4a43] hover:text-[#064E3B]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthModalMode('signup');
                setErrorMsg('');
              }}
              className={`py-2 rounded-lg text-[13px] font-bold transition-all ${
                authModalMode === 'signup'
                  ? 'bg-[#064E3B] text-white shadow-sm'
                  : 'text-[#3d4a43] hover:text-[#064E3B]'
              }`}
            >
              Sign Up
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#ffdad6] text-[#93000a] text-[12px] font-bold flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px]">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* LOGIN FORM */}
        {authModalMode === 'login' && (
          <form onSubmit={handleLogin} className="flex flex-col gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3d4a43] mb-1">
                Email or Mobile Number
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="arun@example.com or 9842123456"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F4EFEA]/80 border border-amber-900/15 text-[14px] font-semibold text-[#141e18] focus:outline-none focus:border-[#064E3B]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3d4a43] mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-[#F4EFEA]/80 border border-amber-900/15 text-[14px] font-semibold text-[#141e18] focus:outline-none focus:border-[#064E3B]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6d7770] hover:text-[#064E3B]"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPass ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-[14px] font-bold shadow-lg shadow-emerald-600/25 transition-all disabled:opacity-60 mt-1"
            >
              {submitting ? 'Signing In...' : 'Sign In & Continue'}
            </button>

            <p className="text-[11px] text-center text-[#6d7770]">
              Passwords are encrypted with salted scrypt hashing on the server.
            </p>
          </form>
        )}

        {/* SIGNUP FORM */}
        {authModalMode === 'signup' && (
          <form onSubmit={handleSignup} className="flex flex-col gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3d4a43] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Arun Kumar"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4EFEA]/80 border border-amber-900/15 text-[14px] font-semibold text-[#141e18] focus:outline-none focus:border-[#064E3B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3d4a43] mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9842123456"
                  className="w-full px-3 py-2 rounded-xl bg-[#F4EFEA]/80 border border-amber-900/15 text-[14px] font-semibold text-[#141e18] focus:outline-none focus:border-[#064E3B]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3d4a43] mb-1">
                  City
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value as 'Madurai' | 'Bengaluru')}
                  className="w-full px-3 py-2 rounded-xl bg-[#F4EFEA]/80 border border-amber-900/15 text-[14px] font-semibold text-[#141e18] focus:outline-none focus:border-[#064E3B]"
                >
                  <option value="Madurai">Madurai</option>
                  <option value="Bengaluru">Bengaluru</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3d4a43] mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="arun@example.com"
                className="w-full px-3.5 py-2 rounded-xl bg-[#F4EFEA]/80 border border-amber-900/15 text-[14px] font-semibold text-[#141e18] focus:outline-none focus:border-[#064E3B]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3d4a43] mb-1">
                Password (min 6 chars) *
              </label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="w-full px-3.5 py-2 pr-10 rounded-xl bg-[#F4EFEA]/80 border border-amber-900/15 text-[14px] font-semibold text-[#141e18] focus:outline-none focus:border-[#064E3B]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6d7770] hover:text-[#064E3B]"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPass ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-[14px] font-bold shadow-lg shadow-emerald-600/25 transition-all disabled:opacity-60 mt-1"
            >
              {submitting ? 'Creating Account...' : 'Sign Up & Send OTP'}
            </button>
          </form>
        )}

        {/* OTP VERIFICATION FORM */}
        {authModalMode === 'otp' && (
          <form onSubmit={handleVerifyOtp} className="flex flex-col gap-3">
            <div className="p-3.5 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-[13px] text-[#064E3B]">
              {firebaseSmsSent ? (
                <>
                  <strong>Firebase SMS OTP Sent!</strong> Enter the 6-digit code sent to{' '}
                  <strong className="tabular-nums">{user?.phone || 'your mobile'}</strong>.
                </>
              ) : (
                <>
                  Verify your mobile number{' '}
                  <strong className="tabular-nums">{user?.phone || ''}</strong> to unlock instant
                  turf booking.
                </>
              )}
            </div>

            {firebaseSmsNotice && (
              <div className="p-2.5 rounded-xl bg-[#FEF3C7]/80 border border-amber-300 text-[#92400e] text-[11px] font-semibold">
                {firebaseSmsNotice}
              </div>
            )}

            {!firebaseSmsSent && devOtpPreview && (
              <div className="p-2.5 rounded-xl bg-[#FEF3C7] border border-amber-300 text-[#92400e] text-[12px] font-bold flex items-center justify-between">
                <span>Local Fallback OTP:</span>
                <span className="font-mono text-[15px] tracking-widest bg-white px-2.5 py-0.5 rounded-lg border border-amber-200">
                  {devOtpPreview}
                </span>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#3d4a43] mb-1">
                Enter 6-Digit OTP
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="123456"
                className="w-full px-4 py-3 rounded-xl bg-[#F4EFEA]/80 border border-amber-900/20 text-center text-[22px] font-extrabold tracking-[0.4em] text-[#064E3B] focus:outline-none focus:border-[#064E3B] tabular-nums"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || otpCode.length !== 6}
              className="w-full py-3 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-[14px] font-bold shadow-lg shadow-emerald-600/25 transition-all disabled:opacity-50"
            >
              {submitting ? 'Verifying...' : 'Verify Mobile & Unlock Booking'}
            </button>

            <button
              type="button"
              onClick={handleResendOtp}
              disabled={submitting}
              className="w-full py-2 rounded-xl bg-[#f7f5f2] hover:bg-[#eae7e2] text-[#064E3B] text-[12px] font-bold transition-colors"
            >
              Resend OTP
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
