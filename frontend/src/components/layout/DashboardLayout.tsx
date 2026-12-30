'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Breadcrumb } from './Breadcrumb';
import { CategorySubNav } from './CategorySubNav';
import { getRoleDashboardHref, isKnownRole, isRouteAllowedForRole } from '@/lib/navigation';
import { apiRequest } from '@/services/api';
import { Factory, Sparkles } from 'lucide-react';
import {
  clearStoredSession,
  getStoredToken,
  getStoredUser,
  setStoredUser,
  USER_UPDATED_EVENT,
} from '@/services/session';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [sessionVersion, setSessionVersion] = useState(0);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Splash Display Timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setMounted(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // Re-run the guard whenever the session changes (same tab or another tab).
  useEffect(() => {
    const bump = () => setSessionVersion((v) => v + 1);
    window.addEventListener('storage', bump);
    window.addEventListener(USER_UPDATED_EVENT, bump);
    return () => {
      window.removeEventListener('storage', bump);
      window.removeEventListener(USER_UPDATED_EVENT, bump);
    };
  }, []);

  // Refresh the cached profile from the server once per full page load, so
  // role / staff-permission changes take effect without a re-login.
  useEffect(() => {
    if (!getStoredToken()) return;
    let cancelled = false;

    apiRequest('/auth/me')
      .then((res) => {
        if (cancelled || !res?.data?.role) return;
        setStoredUser({ ...(getStoredUser() || {}), ...res.data });
      })
      .catch(() => {
        // 401s are handled by the API layer (silent refresh or redirect to /login).
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Route Authentication & Authorization Guard
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Clean malformed /undefined segments produced by links built from missing ids.
    if (pathname?.includes('/undefined')) {
      const cleanPath = pathname.split('/').filter((segment) => segment && segment !== 'undefined').join('/');
      router.replace(cleanPath ? `/${cleanPath}` : '/');
      return;
    }

    const token = getStoredToken();
    const user = getStoredUser();

    const isPublicPage = pathname === '/login' || pathname === '/portfolio' || pathname === '/register';

    if (!token) {
      if (!isPublicPage) router.replace('/portfolio');
      else setAuthChecked(true);
      return;
    }

    // A token without a valid, known role is a broken session: fail closed.
    if (!user?.role || !isKnownRole(user.role)) {
      clearStoredSession();
      router.replace('/login');
      return;
    }

    const home = getRoleDashboardHref(user.role) as string;

    if (isPublicPage) {
      router.replace(home);
      return;
    }

    if (!isRouteAllowedForRole(pathname, user.role, Boolean(user.canManageStaff))) {
      router.replace(home);
      return;
    }

    setAuthChecked(true);
  }, [pathname, router, sessionVersion]);

  if (!mounted || !authChecked) {
    return (
      <div className="fixed inset-0 z-[99999] bg-navy flex flex-col items-center justify-center overflow-hidden font-sans select-none">
        {/* Ambient 3D Glowing Orbs */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-glacier/20 rounded-full blur-[140px] pointer-events-none animate-pulse"></div>
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] bg-lemon/15 rounded-full blur-[120px] pointer-events-none animate-pulse" style={{ animationDelay: '1.5s' }}></div>

        {/* 3D Glass Card */}
        <div className="relative z-10 bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] p-10 sm:p-12 flex flex-col items-center shadow-[0_30px_70px_rgba(0,0,0,0.5)] transform hover:scale-[1.02] transition-transform duration-500 max-w-sm w-full mx-4">

          {/* Animated 3D Ring Logo */}
          <div className="relative w-20 h-20 flex items-center justify-center mb-8">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-glacier via-lemon to-glacier opacity-70 blur-md animate-spin" style={{ animationDuration: '6s' }}></div>
            <div className="relative w-16 h-16 rounded-2xl bg-navy border border-white/20 flex items-center justify-center shadow-xl">
              <Factory className="w-8 h-8 text-lemon animate-bounce" style={{ animationDuration: '2s' }} />
            </div>
            <div className="absolute -inset-2 rounded-3xl border border-white/10 animate-ping opacity-20 pointer-events-none"></div>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight text-center mb-1">
            Villzone<span className="text-glacier">ERP</span>
          </h1>

          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-extrabold uppercase tracking-widest text-lemon mb-8 shadow-inner">
            <Sparkles className="w-3 h-3 text-lemon animate-spin" style={{ animationDuration: '4s' }} />
            <span>Control Center</span>
          </div>

          {/* Animated 3D Shimmer Progress Bar */}
          <div className="w-full h-2 bg-navy-dark/60 rounded-full overflow-hidden border border-white/10 relative p-0.5 shadow-inner">
            <div className="h-full bg-gradient-to-r from-glacier via-lemon to-glacier rounded-full w-full relative overflow-hidden">
              <div className="absolute inset-0 bg-white/40 animate-[shimmer_1.5s_infinite] -translate-x-full"></div>
            </div>
          </div>

          <p className="text-[11px] font-bold text-white/50 tracking-wider uppercase mt-4 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Initializing System Session...
          </p>
        </div>
      </div>
    );
  }

  if (pathname === '/login' || pathname === '/portfolio' || pathname === '/register') {
    return <>{children}</>;
  }

  const user = getStoredUser();
  const isLimitedRole = user?.role === 'MARKETING_EMPLOYEE' || user?.role === 'PRODUCTION_WORKER' || user?.role === 'INVENTORY_MANAGER';

  return (
    <div className="flex min-h-screen bg-workspace w-full max-w-full">
      <Sidebar mobileOpen={mobileSidebarOpen} setMobileOpen={setMobileSidebarOpen} />
      <div className="flex-1 flex flex-col min-w-0 w-full max-w-full">
        <Header onMenuClick={() => setMobileSidebarOpen(true)} />
        <main className={`flex-1 p-4 sm:p-6 lg:p-8 w-full mx-auto min-w-0 ${isLimitedRole ? 'max-w-full' : 'max-w-7xl'}`}>
          <Breadcrumb />
          <CategorySubNav />
          {children}
        </main>
      </div>
    </div>
  );
};
