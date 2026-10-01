'use client';

import React, { useState } from 'react';
import { LogOut } from 'lucide-react';

export default function AdminSignOutButton() {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleSignOut = async () => {
    setIsLoggingOut(true);
    try {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
      });
    } catch (err) {
      console.error('Logout API call error:', err);
    }

    // Clear any accessible client-side cookies
    document.cookie = 'inkthread_admin_session=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';

    // Redirect to the storefront homepage (not admin login page)
    window.location.href = '/';
  };

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isLoggingOut}
      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-colors disabled:opacity-50"
      title="Sign Out to Storefront Homepage"
    >
      <LogOut className="w-4 h-4" />
      <span>{isLoggingOut ? 'Signing Out...' : 'Sign Out'}</span>
    </button>
  );
}
