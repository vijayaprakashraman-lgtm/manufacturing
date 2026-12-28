'use client';

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Breadcrumb } from './Breadcrumb';
import { CategorySubNav } from './CategorySubNav';
import { getRoleDashboardHref, isKnownRole, isRouteAllowedForRole } from '@/lib/navigation';
import { apiRequest } from '@/services/api';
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
      <div
        style={{
          backgroundColor: '#0C1B48',
          minHeight: '100vh',
          width: '100vw',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#ffffff',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          position: 'fixed',
          top: 0,
          left: 0,
          zIndex: 99999,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '28px',
            padding: '40px 48px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          }}
        >
          <h1
            style={{
              fontSize: '22px',
              fontWeight: 900,
              letterSpacing: '-0.5px',
              color: '#ffffff',
              margin: '0 0 6px 0',
            }}
          >
            Villzone ERP
          </h1>
          <p
            style={{
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '1px',
              textTransform: 'uppercase',
              color: '#F2EA1E',
              margin: '0 0 20px 0',
            }}
          >
            Super Admin & Business Control Center
          </p>
          <div
            style={{
              width: '180px',
              height: '4px',
              backgroundColor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '999px',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                width: '60%',
                height: '100%',
                background: 'linear-gradient(90deg, #62A7EA, #F2EA1E)',
                borderRadius: '999px',
              }}
            ></div>
          </div>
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
