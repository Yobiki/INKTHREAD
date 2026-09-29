'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, User, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../../../lib/auth-context';

export default function RegisterPage() {
  const router = useRouter();
  const { refreshSession } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim() || !email.trim() || !phone.trim() || phone.trim().length !== 10) {
      setErrorMsg('Please enter your full name, email address, and 10-digit mobile number.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          identifier: email.trim(),
          type: 'email',
          purpose: 'register',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to send verification code.');
      } else {
        setOtpSent(true);
        setCountdown(45);
        if (data.devHint) setDevOtpHint(data.devHint);
      }
    } catch {
      setErrorMsg('Network error sending verification code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyAndRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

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
          identifier: email.trim(),
          otpCode: otpCode.trim(),
          purpose: 'register',
          name: name.trim(),
          phone: phone.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Invalid or expired OTP.');
      } else {
        await refreshSession();
        router.push('/account');
      }
    } catch {
      setErrorMsg('Network error verifying code.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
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
          <h1 className="text-2xl font-serif font-bold text-[#111111]">Create an Account</h1>
          <p className="text-xs text-neutral-500">
            Join INKTHREAD to save custom designs and enjoy swift express checkout.
          </p>
        </div>

        <AnimatePresence>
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

        <AnimatePresence mode="wait">
          {!otpSent ? (
            <motion.form 
              key="reg-info-form"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleSendOtp} 
              className="space-y-4"
            >
              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 pl-10 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                  />
                  <User className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 pl-10 border border-neutral-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#F65743] focus:outline-none"
                  />
                  <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-neutral-600 block mb-1">Mobile Number (India)</label>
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
                {isLoading ? 'Sending Code...' : 'Send Verification OTP'}
              </motion.button>
            </motion.form>
          ) : (
            <motion.form 
              key="reg-otp-form"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              onSubmit={handleVerifyAndRegister} 
              className="space-y-4"
            >
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="text-xs font-bold text-neutral-600">Enter 6-Digit Verification Code</label>
                  <button
                    type="button"
                    onClick={() => setOtpSent(false)}
                    className="text-[11px] text-[#F65743] hover:underline font-semibold"
                  >
                    Edit details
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
                <p className="text-[11px] text-neutral-400 mt-1">Verification code sent to {email}</p>
              </div>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 rounded-xl bg-[#F65743] hover:bg-[#E04826] text-white font-bold text-xs uppercase tracking-wider transition-colors disabled:opacity-50 shadow-md"
              >
                {isLoading ? 'Creating Account...' : 'Verify OTP & Complete Registration'}
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="pt-4 border-t border-neutral-100 text-center text-xs text-neutral-500">
          <span>Already registered? </span>
          <Link href="/auth/login" className="font-extrabold text-[#F65743] hover:underline">
            Sign In Here
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
