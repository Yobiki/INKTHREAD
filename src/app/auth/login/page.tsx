'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../../lib/auth-context';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refreshSession, isAuthenticated } = useAuth();
  const redirectUrl = searchParams.get('redirect') || '/account';

  useEffect(() => {
    if (isAuthenticated) {
      router.push(redirectUrl);
    }
  }, [isAuthenticated, redirectUrl, router]);

  // Tab: 'otp_email' | 'otp_phone' | 'password'
  const [authMode, setAuthMode] = useState<'otp_email' | 'otp_phone' | 'password'>('otp_email');

  // Input states
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');

  // OTP workflow state
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setDevOtpHint(null);

    const identifier = authMode === 'otp_email' ? email.trim() : phone.trim();
    if (!identifier) {
      setErrorMsg(`Please enter your ${authMode === 'otp_email' ? 'email address' : 'mobile number'}.`);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier,
          type: authMode === 'otp_email' ? 'email' : 'phone',
          purpose: 'login',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to send OTP code.');
      } else {
        setOtpSent(true);
        setCountdown(45);
        if (data.devHint) {
          setDevOtpHint(data.devHint);
        }
      }
    } catch {
      setErrorMsg('Network error sending verification code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const identifier = authMode === 'otp_email' ? email.trim() : phone.trim();
    if (!otpCode || otpCode.length !== 6) {
      setErrorMsg('Please enter the 6-digit OTP code.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier,
          otpCode: otpCode.trim(),
          purpose: 'login',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Invalid or expired OTP.');
      } else {
        await refreshSession();
        router.push(redirectUrl);
      }
    } catch {
      setErrorMsg('Network error verifying code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Email and password are required.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/password-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Login failed.');
      } else {
        await refreshSession();
        router.push(redirectUrl);
      }
    } catch {
      setErrorMsg('Network error logging in.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="bg-white rounded-3xl border border-[#E8E2D5] p-6 sm:p-10 shadow-sm space-y-6"
    >
      <div className="text-center space-y-2">
        <span className="font-extrabold text-2xl tracking-tighter text-[#111111] select-none block">
          INK<span className="text-[#F65743]">THREAD</span>
        </span>
        <h1 className="text-2xl font-serif font-bold text-[#111111]">Welcome Back</h1>
        <p className="text-xs text-neutral-500">
          Sign in to track orders, manage saved designs, and checkout faster.
        </p>
      </div>

      {/* Auth Mode Selectors with Animated Pill */}
      <div className="flex border border-neutral-200 rounded-2xl p-1 bg-[#FAF7F0] text-xs font-bold relative">
        {(['otp_email', 'otp_phone', 'password'] as const).map((mode) => {
          const labels = {
            otp_email: 'Email OTP',
            otp_phone: 'Mobile OTP',
            password: 'Password',
          };
          const isActive = authMode === mode;
          return (
            <button
              key={mode}
              onClick={() => {
                setAuthMode(mode);
                setOtpSent(false);
                setErrorMsg(null);
              }}
              className={`flex-1 py-2 rounded-xl transition-colors relative z-10 ${
                isActive ? 'text-[#111111]' : 'text-neutral-500 hover:text-neutral-800'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="loginTabHighlight"
                  className="absolute inset-0 bg-white rounded-xl shadow-xs -z-10"
                  transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                />
              )}
              <span>{labels[mode]}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {errorMsg && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-bold flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}

        {devOtpHint && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-mono font-bold"
          >
            ⚡ Quick Test Code: {devOtpHint}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. OTP Email Flow */}
      {authMode === 'otp_email' && (
        <AnimatePresence mode="wait">
          {!otpSent ? (
            <motion.form 
              key="email-form"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleSendOtp} 
              className="space-y-4"
            >
              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="your.email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 pl-10 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                  />
                  <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl bg-[#111111] hover:bg-black text-white font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 shadow-md"
              >
                {isLoading ? 'Sending Code...' : 'Send Verification OTP'}
              </motion.button>
            </motion.form>
          ) : (
            <motion.form 
              key="email-otp-form"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleVerifyOtp} 
              className="space-y-4"
            >
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-neutral-600">Enter 6-Digit Code</label>
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="text-[11px] text-[#F65743] hover:underline font-semibold"
                  >
                    Change email
                  </button>
                </div>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="123456"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full px-4 py-3 border border-neutral-300 rounded-xl text-center text-lg font-mono font-bold tracking-widest focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                />
                <p className="text-[11px] text-neutral-400 mt-1">Sent to {email}</p>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl bg-[#F65743] hover:bg-[#E04834] text-white font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 shadow-md"
              >
                {isLoading ? 'Verifying...' : 'Verify OTP & Continue'}
              </motion.button>

              <div className="text-center">
                {countdown > 0 ? (
                  <span className="text-xs text-neutral-400">Resend code in {countdown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="text-xs font-bold text-[#F65743] hover:underline"
                  >
                    Resend Verification OTP
                  </button>
                )}
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      )}

      {/* 2. OTP Phone Flow */}
      {authMode === 'otp_phone' && (
        <AnimatePresence mode="wait">
          {!otpSent ? (
            <motion.form 
              key="phone-form"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleSendOtp} 
              className="space-y-4"
            >
              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">
                  Mobile Number (India)
                </label>
                <div className="flex">
                  <span className="px-3 py-2.5 bg-neutral-100 border border-r-0 border-neutral-300 rounded-l-xl text-xs font-bold text-neutral-600">
                    +91
                  </span>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="flex-1 px-4 py-2.5 border border-neutral-300 rounded-r-xl text-xs font-bold focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                  />
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl bg-[#111111] hover:bg-black text-white font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 shadow-md"
              >
                {isLoading ? 'Sending SMS...' : 'Send SMS Verification Code'}
              </motion.button>
            </motion.form>
          ) : (
            <motion.form 
              key="phone-otp-form"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleVerifyOtp} 
              className="space-y-4"
            >
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-neutral-600">Enter 6-Digit SMS Code</label>
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="text-[11px] text-[#F65743] hover:underline font-semibold"
                  >
                    Change phone
                  </button>
                </div>
                <input
                  type="text"
                  required
                  maxLength={6}
                  placeholder="123456"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full px-4 py-3 border border-neutral-300 rounded-xl text-center text-lg font-mono font-bold tracking-widest focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                />
                <p className="text-[11px] text-neutral-400 mt-1">Sent to +91 {phone}</p>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl bg-[#F65743] hover:bg-[#E04834] text-white font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 shadow-md"
              >
                {isLoading ? 'Verifying...' : 'Verify OTP & Continue'}
              </motion.button>

              <div className="text-center">
                {countdown > 0 ? (
                  <span className="text-xs text-neutral-400">Resend SMS in {countdown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    className="text-xs font-bold text-[#F65743] hover:underline"
                  >
                    Resend SMS Code
                  </button>
                )}
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      )}

      {/* 3. Password Login Flow */}
      {authMode === 'password' && (
        <motion.form 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          onSubmit={handlePasswordLogin} 
          className="space-y-4"
        >
          <div>
            <label className="text-xs font-bold text-neutral-600 block mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your.email@example.com"
              className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#F65743] focus:outline-none"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-neutral-600">Password</label>
              <Link
                href="/auth/forgot-password"
                className="text-[11px] text-[#F65743] hover:underline font-bold"
              >
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-4 py-2.5 border border-neutral-300 rounded-xl text-xs focus:ring-2 focus:ring-[#F65743] focus:outline-none"
            />
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-[#111111] hover:bg-black text-white font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 shadow-md"
          >
            {isLoading ? 'Signing In...' : 'Sign In with Password'}
          </motion.button>
        </motion.form>
      )}

      <div className="pt-4 border-t border-neutral-100 text-center text-xs text-neutral-500">
        <span>New to INKTHREAD? </span>
        <Link href="/auth/register" className="font-extrabold text-[#F65743] hover:underline">
          Create an Account
        </Link>
      </div>
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <Suspense fallback={<div className="p-8 text-center text-xs font-bold text-neutral-500">Loading Login...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
