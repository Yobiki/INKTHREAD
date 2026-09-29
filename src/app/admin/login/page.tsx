'use client';

import React, { useState } from 'react';
import { Shield, Lock, Mail, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('admin@inkthread.in');
  const [password, setPassword] = useState('Admin@InkThread2026');
  const [totpToken, setTotpToken] = useState('');
  const [requireMfa, setRequireMfa] = useState(false);
  const [userId, setUserId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fillAdminCredentials = () => {
    setEmail('admin@inkthread.in');
    setPassword('Admin@InkThread2026');
    setError(null);
  };

  const handleInitialLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed. Please verify credentials.');
      } else if (data.requireMfa) {
        setRequireMfa(true);
        setUserId(data.userId);
      } else {
        // Full hard navigation ensures cookie is passed to Server Components
        window.location.href = '/admin';
      }
    } catch {
      setError('Network error signing into admin portal');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMfaVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/admin/mfa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, token: totpToken.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid authenticator code');
      } else {
        window.location.href = '/admin';
      }
    } catch {
      setError('Network error verifying code');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#141414] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 sm:p-10 max-w-md w-full shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#FF5A36] text-white flex items-center justify-center mx-auto font-black text-xl shadow-md">
            IT
          </div>
          <h1 className="text-2xl font-black text-[#141414]">INKTHREAD Staff Portal</h1>
          <p className="text-xs text-neutral-500">
            Authorized administration and production fulfillment personnel only.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!requireMfa ? (
          <form onSubmit={handleInitialLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">Staff Email</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@inkthread.in"
                  className="w-full px-4 py-2.5 pl-10 border border-neutral-300 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
                />
                <Mail className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">Staff Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full px-4 py-2.5 pl-10 border border-neutral-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
                />
                <Lock className="w-4 h-4 text-neutral-400 absolute left-3 top-3" />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-[#141414] hover:bg-black text-white font-extrabold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
            >
              <span>{isLoading ? 'Authenticating...' : 'Sign In to Portal'}</span>
              <ArrowRight className="w-4 h-4 text-[#FF5A36]" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleMfaVerify} className="space-y-4">
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Two-Factor Authentication is enabled for this account.</span>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">
                Enter 6-Digit Authenticator Code or Backup Code
              </label>
              <input
                type="text"
                required
                maxLength={9}
                placeholder="123456 or XXXX-XXXX"
                value={totpToken}
                onChange={(e) => setTotpToken(e.target.value)}
                className="w-full px-4 py-3 border border-neutral-300 rounded-xl text-center text-lg font-mono font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-[#FF5A36] hover:bg-[#E04826] text-white font-extrabold text-xs uppercase tracking-wider transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Verifying...' : 'Verify MFA Code'}
            </button>
          </form>
        )}

        <div className="pt-2 p-3 bg-neutral-50 rounded-2xl border border-neutral-200 text-center space-y-1.5">
          <span className="text-[10px] text-neutral-500 uppercase font-extrabold block">Default Super Admin Credentials</span>
          <div className="text-xs font-mono text-neutral-800 font-bold">
            admin@inkthread.in &bull; Admin@InkThread2026
          </div>
          <button
            type="button"
            onClick={fillAdminCredentials}
            className="text-[11px] font-bold text-[#FF5A36] hover:underline flex items-center justify-center gap-1 mx-auto"
          >
            <Sparkles className="w-3 h-3" />
            <span>Fill Admin Credentials</span>
          </button>
        </div>
      </div>
    </div>
  );
}
