'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Factory, Lock, Mail, Eye, EyeOff, ShieldCheck, ArrowRight, AlertCircle, X, CheckCircle2 } from 'lucide-react';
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
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-navy/80 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div
        className="absolute inset-0 cursor-pointer min-h-full"
        onClick={onClose}
      ></div>

      <div className="w-full max-w-4xl bg-white rounded-[2rem] shadow-2xl border border-navy/10 overflow-hidden flex flex-col md:flex-row relative z-10 animate-in zoom-in-95 duration-200 my-8">

        {/* Mobile Close Button */}
        <button
          onClick={onClose}
          className="md:hidden absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white z-50"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Side (Branding & Info) */}
        <div className="md:w-5/12 bg-navy p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-glacier/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

          <div className="relative z-10">
            <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center shadow-lg mb-6 backdrop-blur-sm border border-white/20">
              <Factory className="w-6 h-6 text-lemon" />
            </div>
            <h2 className="text-3xl font-black text-white leading-tight mb-4">
              Welcome Back to <span className="text-glacier">Villzone ERP</span>
            </h2>
            <p className="text-white/70 font-medium text-sm leading-relaxed">
              Sign in to access your role-specific dashboard, monitor multi-branch operations, and track manufacturing batches in real time.
            </p>
          </div>

          <div className="relative z-10 mt-12 md:mt-0 hidden sm:block">
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-white/90 text-xs font-bold bg-white/5 p-3 rounded-xl border border-white/10">
                <CheckCircle2 className="w-4 h-4 text-lemon shrink-0" />
                <span>Role-Based Access Control</span>
              </div>
              <div className="flex items-center gap-3 text-white/90 text-xs font-bold bg-white/5 p-3 rounded-xl border border-white/10">
                <CheckCircle2 className="w-4 h-4 text-glacier shrink-0" />
                <span>Real-Time Inventory & Production</span>
              </div>
              <div className="flex items-center gap-3 text-white/90 text-xs font-bold bg-white/5 p-3 rounded-xl border border-white/10">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Encrypted Session Security</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side (Login Form) */}
        <div className="md:w-7/12 p-8 sm:p-10 relative">
          <button
            onClick={onClose}
            className="hidden md:flex absolute top-6 right-6 w-8 h-8 rounded-full bg-workspace items-center justify-center text-navy/40 hover:text-navy hover:bg-navy/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="mb-8">
            <h3 className="text-2xl font-extrabold text-navy">Sign In to Dashboard</h3>
            <p className="text-xs font-medium text-navy/60 mt-1">Enter your credentials to access your control panel.</p>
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

            <div className="flex items-center justify-between text-xs pt-1">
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
              className="w-full py-4 px-4 bg-navy hover:bg-navy-light text-white font-extrabold rounded-xl shadow-lg shadow-navy/20 transition-all flex items-center justify-center gap-2 text-sm disabled:opacity-50 mt-2"
            >
              {loading ? (
                <span className="inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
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
        </div>
      </div>
    </div>
  );
}
