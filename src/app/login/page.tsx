'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShieldCheck, Lock, User, AlertCircle } from 'lucide-react';
import { Navbar } from '@/components/shared/Navbar';
import { FestiveParticles } from '@/components/three/FestiveParticles';

const QUICK_ACCOUNTS = [
  { label: 'Super Admin', u: 'superadmin', p: 'jessy@super2026', badge: 'Owner' },
  { label: 'Thirunindravur Admin', u: 'adminA', p: 'adminA@2026', badge: 'Thirunindravur' },
  { label: 'Avadi Admin', u: 'adminB', p: 'adminB@2026', badge: 'Avadi' },
  { label: 'Padi Admin', u: 'adminC', p: 'adminC@2026', badge: 'Padi' },
];

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed');
        return;
      }
      if (data.user.role === 'SUPER_ADMIN') {
        router.push('/super-admin');
      } else {
        router.push('/admin');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen">
      <FestiveParticles />
      <Navbar />

      <main className="relative z-10 mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-3xl p-7 sm:p-8"
        >
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/40 bg-[#C80815]/30 text-amber-300">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h1 className="font-serif text-2xl font-bold text-white">
              Staff & Admin Portal
            </h1>
            <p className="mt-1 text-xs text-amber-100/70">
              Sign in as Super Admin or Area Admin (A, B, C)
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-400/40 bg-red-500/20 px-3 py-2.5 text-xs text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amber-200/80">
                Username
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-300/60" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="superadmin / adminA / adminB / adminC"
                  className="w-full rounded-xl border border-white/15 bg-black/40 py-3 pl-10 pr-4 text-sm text-white placeholder-white/30 outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-amber-200/80">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-300/60" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/15 bg-black/40 py-3 pl-10 pr-4 text-sm text-white placeholder-white/30 outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-gradient-to-r from-[#C80815] via-[#E11D48] to-amber-600 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:brightness-110"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          {/* Quick Demo Switcher */}
          <div className="mt-6 border-t border-white/10 pt-5">
            <p className="mb-2.5 text-center text-[11px] font-semibold uppercase tracking-wider text-amber-300/75">
              Quick Demo Credentials
            </p>
            <div className="grid grid-cols-2 gap-2">
              {QUICK_ACCOUNTS.map((acc) => (
                <button
                  key={acc.u}
                  type="button"
                  onClick={() => {
                    setUsername(acc.u);
                    setPassword(acc.p);
                  }}
                  className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-xs transition hover:border-amber-400/40 hover:bg-white/10"
                >
                  <span className="block font-bold text-white">{acc.label}</span>
                  <span className="text-[10px] text-amber-300/80">{acc.badge}</span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
