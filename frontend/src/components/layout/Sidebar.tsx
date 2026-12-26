'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Factory, LayoutDashboard, ShieldCheck, X } from 'lucide-react';
import { getActiveNavGroup, getRoleDashboardHref, navGroups } from '@/lib/navigation';
import { getStoredUser, USER_UPDATED_EVENT, type StoredUser } from '@/services/session';

export interface SidebarProps {
  mobileOpen?: boolean;
  setMobileOpen?: (open: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, setMobileOpen }) => {
  const pathname = usePathname();
  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    const loadUser = () => setUser(getStoredUser());

    loadUser();
    window.addEventListener('storage', loadUser);
    window.addEventListener(USER_UPDATED_EVENT, loadUser);
    return () => {
      window.removeEventListener('storage', loadUser);
      window.removeEventListener(USER_UPDATED_EVENT, loadUser);
    };
  }, []);

  // Auto-close mobile drawer on route change
  useEffect(() => {
    setMobileOpen?.(false);
  }, [pathname, setMobileOpen]);

  const userRole = user?.role || '';
  const canManageStaff = Boolean(user?.canManageStaff);

  // Hide sidebar completely for single-screen Marketing, Worker, and Inventory Manager roles
  if (userRole === 'MARKETING_EMPLOYEE' || userRole === 'PRODUCTION_WORKER' || userRole === 'INVENTORY_MANAGER') {
    return null;
  }

  const dashboardHref = getRoleDashboardHref(userRole) || '/login';
  const isDashboardActive = Boolean(userRole) && pathname === dashboardHref;
  const isGroupedSidebar = userRole === 'SUPER_ADMIN' || userRole === 'OWNER_ADMIN' || userRole === 'BRANCH_MANAGER';

  // Filter groups for role
  const filteredGroups = navGroups
    .map((group) => {
      const allowedItems = group.items.filter((item) => {
        if (!item.roles.includes(userRole)) return false;
        if (item.requiresStaffPermission && userRole === 'BRANCH_MANAGER' && !canManageStaff) {
          return false;
        }
        return true;
      });

      return {
        ...group,
        items: allowedItems,
      };
    })
    .filter((group) => group.items.length > 0);

  // Group owning the current route (including aliased routes like /products/add).
  const activeGroup = getActiveNavGroup(pathname);

  // Single screen workspace item for Worker & Marketing roles
  const filteredFlatNavItems = userRole === 'PRODUCTION_WORKER'
    ? [{ name: 'Product Maker Workspace', href: '/worker-dashboard', icon: LayoutDashboard, roles: ['PRODUCTION_WORKER'] }]
    : userRole === 'MARKETING_EMPLOYEE'
    ? [{ name: 'Marketing Workspace', href: '/marketing-dashboard', icon: LayoutDashboard, roles: ['MARKETING_EMPLOYEE'] }]
    : [];

  const sidebarContent = (
    <>
      {/* Brand Header */}
      <div className="p-6 border-b border-white/10 flex items-center justify-between gap-3 bg-navy">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-glacier flex items-center justify-center shadow-md">
            <Factory className="w-6 h-6 text-navy" />
          </div>
          <div>
            <h1 className="font-extrabold text-lg tracking-wide text-white">Villzone</h1>
            <p className="text-xs text-lemon font-bold uppercase tracking-wider">Manufacturing ERP</p>
          </div>
        </div>
        {mobileOpen && (
          <button
            onClick={() => setMobileOpen?.(false)}
            className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      {isGroupedSidebar ? (
        <nav className="flex-1 overflow-y-auto px-4 py-4 space-y-1.5 scrollbar-thin bg-navy">
          {/* Top-Level Dashboard Link */}
          <Link
            href={dashboardHref}
            className={`flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 min-h-[48px] ${
              isDashboardActive
                ? 'bg-glacier text-navy shadow-lg font-extrabold border-l-4 border-lemon'
                : 'text-white/80 hover:bg-white/10 hover:text-white'
            }`}
          >
            <div className="w-5 h-5 flex-shrink-0 mr-3 flex items-center justify-center">
              <LayoutDashboard
                className={`w-5 h-5 ${
                  isDashboardActive ? 'text-navy' : 'text-glacier'
                }`}
              />
            </div>
            <span className="flex-1 leading-tight text-left">
              {userRole === 'SUPER_ADMIN' ? 'Super Admin Dashboard' : 'Dashboard'}
            </span>
          </Link>

          {/* Top-Level Category Links */}
          {filteredGroups.map((group) => {
            const GroupIcon = group.icon;
            const primaryHref = group.items[0]?.href || '/';
            const isGroupActive = activeGroup?.id === group.id;

            return (
              <Link
                key={group.id}
                href={primaryHref}
                className={`flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 min-h-[48px] ${
                  isGroupActive
                    ? 'bg-glacier text-navy shadow-lg font-extrabold border-l-4 border-lemon'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className="w-5 h-5 flex-shrink-0 mr-3 flex items-center justify-center">
                  <GroupIcon
                    className={`w-5 h-5 ${
                      isGroupActive ? 'text-navy' : 'text-glacier'
                    }`}
                  />
                </div>
                <span className="flex-1 leading-tight text-left">{group.title}</span>
              </Link>
            );
          })}
        </nav>
      ) : (
        /* Flat Single List for Worker & Marketing */
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-2 bg-navy">
          {filteredFlatNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 min-h-[48px] ${
                  isActive
                    ? 'bg-glacier text-navy shadow-lg font-extrabold border-l-4 border-lemon'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className="w-5 h-5 flex-shrink-0 mr-3 flex items-center justify-center">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-navy' : 'text-glacier'}`} />
                </div>
                <span className="flex-1 leading-tight text-left">{item.name}</span>
              </Link>
            );
          })}
        </nav>
      )}

      {/* System Status Footer */}
      <div className="p-4 border-t border-white/10 bg-navy-dark">
        <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-white/5 border border-white/10">
          <ShieldCheck className="w-5 h-5 text-lemon" />
          <div className="text-xs">
            <p className="font-semibold text-white">System Protected</p>
            <p className="text-white/70 text-[10px]">Role: {userRole ? userRole.replace('_', ' ') : 'NOT SIGNED IN'}</p>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-navy text-white flex-col h-screen sticky top-0 shadow-2xl z-20 border-r border-white/10">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="lg:hidden flex fixed inset-0 z-50">
          <div
            className="fixed inset-0 backdrop-blur-sm transition-opacity bg-navy-dark/80"
            onClick={() => setMobileOpen?.(false)}
          />
          <aside className="relative z-10 overflow-y-auto flex flex-col h-full w-64 max-w-[85vw] bg-navy text-white shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
