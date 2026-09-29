'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Key, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import { User } from '../../lib/types';

export default function AdminMfaSetupForm({ user }: { user: User }) {
  const router = useRouter();
  const [qrCodeUrl, setQrCodeUrl] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [totpToken, setTotpToken] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartSetup = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/mfa/setup', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to initialize MFA');
      } else {
        setQrCodeUrl(data.qrCode);
        setSecret(data.secret);
        setBackupCodes(data.backupCodes || []);
      }
    } catch {
      setError('Network error initializing MFA');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifySetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!totpToken || totpToken.length !== 6) return;

    setIsVerifying(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/mfa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          token: totpToken.trim(),
          isSetupVerification: true,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid authenticator code');
      } else {
        setIsSuccess(true);
        setTimeout(() => router.push('/admin'), 2000);
      }
    } catch {
      setError('Verification network error');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-10 space-y-8">
      <div>
        <Link
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-500 hover:text-black mb-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
        <span className="text-xs font-black uppercase tracking-widest text-[#FF5A36] block">
          Security Hardening
        </span>
        <h1 className="text-3xl font-black text-[#141414] mt-1">
          Two-Factor Authentication (TOTP)
        </h1>
        <p className="text-xs text-neutral-500 mt-1">
          Protect the admin print and fulfillment queues with an authenticator app (Google Authenticator, Microsoft Authenticator, or 1Password).
        </p>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>MFA successfully enabled! Redirecting to Dashboard...</span>
        </div>
      )}

      {!qrCodeUrl ? (
        <div className="bg-white rounded-3xl border border-neutral-200 p-8 shadow-sm space-y-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h3 className="font-black text-lg text-[#141414]">Enable TOTP Two-Factor Authentication</h3>
          <p className="text-xs text-neutral-500 max-w-md mx-auto">
            Once enabled, signing into the INKTHREAD admin portal will require entering a rotating 6-digit code from your authenticator app.
          </p>

          <button
            onClick={handleStartSetup}
            disabled={isLoading}
            className="px-6 py-3 rounded-xl bg-[#141414] text-white font-extrabold text-xs uppercase tracking-wider hover:bg-black transition-colors"
          >
            {isLoading ? 'Generating Keys...' : 'Generate Authenticator QR Code'}
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-neutral-200 p-8 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-neutral-100">
            {/* QR Code */}
            <div className="p-3 bg-white border border-neutral-300 rounded-2xl shadow-sm shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrCodeUrl} alt="TOTP QR Code" className="w-48 h-48" />
            </div>

            <div className="space-y-3 text-xs text-neutral-600">
              <h3 className="font-extrabold text-sm text-[#141414]">Step 1: Scan with Authenticator App</h3>
              <p>
                Open Google Authenticator, Microsoft Authenticator, or 1Password on your mobile device and scan this QR code.
              </p>
              <div>
                <span className="font-bold text-neutral-500 block mb-0.5">Manual Entry Key:</span>
                <span className="font-mono bg-neutral-100 px-2 py-1 rounded text-neutral-900 font-bold">
                  {secret}
                </span>
              </div>
            </div>
          </div>

          {/* Emergency Backup Codes */}
          {backupCodes.length > 0 && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                <Key className="w-4 h-4 text-amber-700" />
                <span>Single-Use Emergency Backup Codes</span>
              </div>
              <p className="text-[11px] text-amber-800">
                Save these codes in a safe place. If you ever lose access to your phone, each code can be used once to log in.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 font-mono text-xs font-bold text-neutral-800">
                {backupCodes.map((code) => (
                  <span key={code} className="bg-white px-2 py-1 rounded border border-amber-200 text-center">
                    {code}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Step 2: Verification Input */}
          <form onSubmit={handleVerifySetup} className="space-y-4 pt-2">
            <h3 className="font-extrabold text-sm text-[#141414]">Step 2: Enter Verification Code</h3>
            <div>
              <label className="text-xs font-bold text-neutral-600 block mb-1">
                6-Digit Authenticator Code
              </label>
              <input
                type="text"
                required
                maxLength={6}
                placeholder="123456"
                value={totpToken}
                onChange={(e) => setTotpToken(e.target.value)}
                className="w-full sm:w-64 px-4 py-2.5 border border-neutral-300 rounded-xl text-center text-lg font-mono font-bold focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isVerifying}
              className="px-8 py-3 rounded-xl bg-[#FF5A36] hover:bg-[#E04826] text-white font-extrabold text-xs uppercase tracking-wider transition-colors disabled:opacity-50"
            >
              {isVerifying ? 'Verifying...' : 'Verify & Activate MFA'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
