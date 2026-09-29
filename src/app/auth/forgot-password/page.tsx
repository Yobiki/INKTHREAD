'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, CheckCircle2, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    try {
      await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: email.trim(), type: 'email', purpose: 'reset_password' }),
      });
      setSubmitted(true);
    } catch {
      setSubmitted(true);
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
        <Link
          href="/auth/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-black transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Login</span>
        </Link>

        <div>
          <h1 className="text-2xl font-serif font-bold text-[#111111]">Reset Account Password</h1>
          <p className="text-xs text-neutral-500 mt-1">
            Enter your registered email address and we'll send you a single-use verification code to regain access.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div 
              key="submitted-state"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-2"
            >
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Recovery Code Dispatched</span>
              </div>
              <p>
                If an account exists for {email}, a recovery code has been sent. You can also sign in directly using Email OTP.
              </p>
              <div className="pt-2">
                <Link href="/auth/login" className="font-bold underline text-emerald-900">
                  Proceed to Login with OTP
                </Link>
              </div>
            </motion.div>
          ) : (
            <motion.form 
              key="request-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              onSubmit={handleSubmit} 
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
                {isLoading ? 'Sending...' : 'Send Password Reset Code'}
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
