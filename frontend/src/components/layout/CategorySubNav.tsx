'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getActiveNavGroup } from '@/lib/navigation';
import { getStoredUser, USER_UPDATED_EVENT, type StoredUser } from '@/services/session';

export const CategorySubNav: React.FC = () => {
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

  const userRole = user?.role || '';
  const canManageStaff = Boolean(user?.canManageStaff);

  // Don't show subnav on dashboard / login routes or single-screen worker/marketing roles
  if (
    !userRole ||
    pathname === '/' ||
    pathname === '/login' ||
    pathname === '/branch-dashboard' ||
    pathname === '/worker-dashboard' ||
    pathname === '/marketing-dashboard' ||
    userRole === 'PRODUCTION_WORKER' ||
    userRole === 'MARKETING_EMPLOYEE' ||
    userRole === 'INVENTORY_MANAGER'
  ) {
    return null;
  }

  // Find active group based on current pathname
  const activeGroup = getActiveNavGroup(pathname);

  if (!activeGroup) return null;

  // Filter items allowed for user role
  const allowedItems = activeGroup.items.filter((item) => {
    if (!item.roles.includes(userRole)) return false;
    if (item.requiresStaffPermission && userRole === 'BRANCH_MANAGER' && !canManageStaff) {
      return false;
    }
    return true;
  });

  if (allowedItems.length === 0) return null;

  const GroupIcon = activeGroup.icon;

  return (
    <div className="mb-6 bg-white rounded-2xl p-4 shadow-sm border border-navy/10 flex flex-col md:flex-row md:items-center justify-between gap-4 w-full max-w-full min-w-0">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-glacier/15 text-navy flex items-center justify-center font-bold shrink-0">
          <GroupIcon className="w-5 h-5 text-glacier" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-extrabold text-navy tracking-wider uppercase">
              {activeGroup.title}
            </h2>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 max-w-full min-w-0">
        {allowedItems.map((item) => {
          const ItemIcon = item.icon;
          const isPathIn = (href: string, aliases?: string[]) =>
            pathname === href ||
            pathname.startsWith(`${href}/`) ||
            (aliases || []).some((alias) => pathname === alias || pathname.startsWith(`${alias}/`));

          // Exact or longest matching item check to avoid parent route double-highlighting
          const isActive =
            isPathIn(item.href, item.aliases) &&
            !allowedItems.some(
              (other) =>
                other.href !== item.href &&
                other.href.length > item.href.length &&
                isPathIn(other.href, other.aliases)
            );

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                isActive
                  ? 'bg-glacier text-navy shadow-md ring-2 ring-glacier/30 font-extrabold border-l-2 border-lemon'
                  : 'bg-navy/5 text-navy hover:bg-glacier/15 hover:text-navy'
              }`}
            >
              <ItemIcon className="w-4 h-4" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
