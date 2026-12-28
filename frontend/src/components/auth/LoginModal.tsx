'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Factory, Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowRight, AlertCircle, X } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { getRoleDashboardHref } from '@/lib/navigation';
import { setStoredSession } from '@/services/session';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToRegister: () => void;
}

export function LoginModal({ isOpen, onClose, onSwitchToRegister }: LoginModalProps) {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier, password }),
      });

      const user = res.data.user;
      setStoredSession({
        accessToken: res.data.accessToken,
        refreshToken: res.data.refreshToken,
        user,
      });

      router.replace(getRoleDashboardHref(user.role) || '/');
    } catch (err: any) {
      setError(err.message || 'Invalid credentials or inactive account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-navy/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="absolute inset-0 cursor-pointer"
        onClick={onClose}
      ></div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 border border-navy/10 relative z-10 animate-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 w-8 h-8 rounded-full bg-workspace flex items-center justify-center text-navy/40 hover:text-navy hover:bg-navy/5 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Brand Header */}
        <div className="text-center mb-8 pt-4">
          <div className="w-16 h-16 rounded-2xl bg-glacier text-navy flex items-center justify-center mx-auto mb-4 shadow-xl border border-navy/10">
            <Factory className="w-8 h-8 text-navy" />
          </div>
          <h2 className="text-2xl font-extrabold text-navy tracking-tight">Villzone ERP</h2>
          <p className="text-xs text-navy/60 mt-1 uppercase tracking-wider font-bold">Sign In to Dashboard</p>
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-700 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">
              Email or Username
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-navy/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Enter email or username"
                className="w-full pl-11 pr-4 py-3 bg-workspace border border-navy/15 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier transition-all text-navy font-semibold placeholder:text-navy/40"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-navy/40 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-11 pr-12 py-3 bg-workspace border border-navy/15 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier transition-all text-navy font-semibold placeholder:text-navy/40"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-navy/40 hover:text-navy transition-colors"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-navy/30 text-glacier focus:ring-glacier"
              />
              <span className="text-navy/70 font-semibold">Remember session</span>
            </label>
            <a href="#forgot" className="text-glacier font-bold hover:underline">Forgot password?</a>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-lemon hover:bg-lemon-hover text-navy font-extrabold rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 border border-lemon/60 mt-2"
          >
            {loading ? (
              <span className="inline-block w-5 h-5 border-2 border-navy border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <span>Sign In to ERP</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-navy/50 font-medium mt-6">
          Don't have an account? <button onClick={onSwitchToRegister} className="text-glacier font-bold hover:underline">Register here</button>
        </p>

        <div className="mt-6 pt-5 border-t border-navy/10 text-center">
          <div className="inline-flex items-center gap-2 text-[11px] text-navy/60 font-semibold">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Secure HTTP-Only Cookies & Role-Based Access Control</span>
          </div>
        </div>
      </div>
    </div>
  );
}
