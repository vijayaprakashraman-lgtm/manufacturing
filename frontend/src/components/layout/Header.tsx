'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ChevronDown, Building2, LogOut, Menu, Shield, User, Key, Eye, EyeOff, X, CheckCircle2, AlertCircle, Factory } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { isRouteAllowedForRole, navItems } from '@/lib/navigation';
import { clearStoredSession, getStoredUser, setStoredUser, USER_UPDATED_EVENT, type StoredUser } from '@/services/session';

interface HeaderProps {
  onMenuClick?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [user, setUser] = useState<StoredUser | null>(null);

  // Global search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  // My Profile & Password Form State
  const [profileData, setProfileData] = useState({
    fullName: '',
    email: '',
    username: '',
    currentPassword: '',
    newPassword: '',
  });

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [modalSuccess, setModalSuccess] = useState('');

  useEffect(() => {
    const loadUser = () => {
      const u = getStoredUser();
      setUser(u);
      if (u) {
        setProfileData((prev) => ({
          ...prev,
          fullName: u.fullName || '',
          email: u.email || '',
          username: u.username || '',
        }));
      }
    };

    loadUser();
    window.addEventListener('storage', loadUser);
    window.addEventListener(USER_UPDATED_EVENT, loadUser);
    return () => {
      window.removeEventListener('storage', loadUser);
      window.removeEventListener(USER_UPDATED_EVENT, loadUser);
    };
  }, []);

  // Role-aware global search over the navigation model.
  const searchResults = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !user?.role) return [];
    const seen = new Set<string>();
    return navItems
      .filter((item) => {
        if (!isRouteAllowedForRole(item.href, user.role, Boolean(user.canManageStaff))) return false;
        if (!item.name.toLowerCase().includes(q)) return false;
        if (seen.has(item.href)) return false;
        seen.add(item.href);
        return true;
      })
      .slice(0, 8);
  }, [searchQuery, user]);

  const goToResult = (href: string) => {
    setSearchQuery('');
    setSearchFocused(false);
    router.push(href);
  };

  const handleLogout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch (err) {
      // ignore
    } finally {
      if (typeof window !== 'undefined') {
        clearStoredSession();
        window.location.href = '/login';
      }
    }
  };

  const openProfileModal = () => {
    if (user) {
      setProfileData({
        fullName: user.fullName || '',
        email: user.email || '',
        username: user.username || '',
        currentPassword: '',
        newPassword: '',
      });
    }
    setModalError('');
    setModalSuccess('');
    setProfileOpen(false);
    setUserModalOpen(true);
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setModalSuccess('');
    setModalLoading(true);

    try {
      const res = await apiRequest('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify(profileData),
      });

      if (res.data) {
        const updatedUser = { ...(user || {}), ...res.data } as StoredUser;
        setUser(updatedUser);
        setStoredUser(updatedUser);
      }

      setModalSuccess('Profile details and password updated successfully!');
      setProfileData((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      setTimeout(() => setModalSuccess(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to update profile or password.');
    } finally {
      setModalLoading(false);
    }
  };

  const getRoleLabel = (role?: string) => {
    if (role === 'SUPER_ADMIN') return 'Super Administrator';
    if (role === 'OWNER_ADMIN') return 'Business Owner';
    if (role === 'BRANCH_MANAGER') return 'Branch Manager';
    if (role === 'PRODUCTION_WORKER') return 'Production Worker';
    if (role === 'MARKETING_EMPLOYEE') return 'Marketing Employee';
    return role || 'System User';
  };

  const getInitials = (name?: string) => {
    if (!name) return 'SA';
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const isLimitedRole = user?.role === 'MARKETING_EMPLOYEE' || user?.role === 'PRODUCTION_WORKER' || user?.role === 'INVENTORY_MANAGER';

  return (
    <header className="h-20 bg-white border-b border-navy/10 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30 shadow-sm w-full max-w-full relative">
      {/* Search & Location Context */}
      <div className="flex items-center gap-3 sm:gap-6 min-w-0">
        {!isLimitedRole && (
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-xl text-navy hover:bg-navy/5 transition-colors shrink-0"
            aria-label="Toggle Navigation Menu"
          >
            <Menu className="w-5 h-5 text-navy" />
          </button>
        )}

        {!isLimitedRole && (
          <div className="relative min-w-0">
            <Search className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 150)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchResults[0]) {
                  e.preventDefault();
                  goToResult(searchResults[0].href);
                }
                if (e.key === 'Escape') {
                  setSearchQuery('');
                  setSearchFocused(false);
                }
              }}
              placeholder="Search ERP system..."
              className="w-36 sm:w-60 md:w-80 pl-10 pr-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm text-navy placeholder:text-navy/40 focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier transition-all font-medium"
            />

            {searchFocused && searchQuery.trim() && (
              <div className="absolute left-0 mt-2 w-full min-w-[16rem] bg-white rounded-2xl shadow-2xl border border-navy/10 py-1.5 z-50">
                {searchResults.length === 0 ? (
                  <p className="px-4 py-2.5 text-xs font-semibold text-navy/50">No matching pages</p>
                ) : (
                  searchResults.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.href}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          goToResult(item.href);
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-navy hover:bg-workspace text-left"
                      >
                        <Icon className="w-4 h-4 text-glacier" />
                        <span>{item.name}</span>
                      </button>
                    );
                  })
                )}
              </div>
            )}
          </div>
        )}
        <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 bg-navy/5 rounded-xl border border-navy/10 shrink-0">
          {user?.role === 'SUPER_ADMIN' ? (
            <>
              <Shield className="w-4 h-4 text-lemon" />
              <span className="text-xs font-bold text-navy">Super Admin Global Authority</span>
            </>
          ) : (
            <>
              <Building2 className="w-4 h-4 text-glacier" />
              <span className="text-xs font-semibold text-navy truncate max-w-[220px]">
                {user?.location?.name || 'Multi-Branch Operations Active'}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Centered Project Branding for Single-Screen Roles */}
      {isLimitedRole && (
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-navy text-lemon flex items-center justify-center font-black shadow-md border border-navy/20 shrink-0">
            <Factory className="w-5 h-5 text-lemon" />
          </div>
          <div className="text-center sm:text-left">
            <h1 className="text-base sm:text-lg font-black text-navy tracking-tight leading-none">
              Manufacturing Management
            </h1>
            <span className="text-[10px] font-extrabold text-navy/50 uppercase tracking-widest block mt-0.5">
              Villzone ERP System
            </span>
          </div>
        </div>
      )}

      {/* Right Controls: User Profile */}
      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2 sm:gap-3 pl-2 pr-2 sm:pr-3 py-1.5 rounded-xl hover:bg-navy/5 transition-colors border border-transparent hover:border-navy/10"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-lemon text-navy font-extrabold flex items-center justify-center shadow-md text-xs border border-navy/10">
              {getInitials(user?.fullName)}
            </div>
            <div className="text-left hidden md:block">
              <p className="text-xs font-bold text-navy">{user?.fullName || 'Super Admin'}</p>
              <p className="text-[10px] text-navy/60 font-semibold">{getRoleLabel(user?.role)}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-navy/40" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-3 w-60 bg-white rounded-2xl shadow-2xl border border-navy/10 py-2 z-50">
              <div className="px-4 py-2 border-b border-navy/10">
                <p className="text-xs font-bold text-navy">{user?.fullName || 'Super Admin'}</p>
                <p className="text-[10px] text-navy/60">{getRoleLabel(user?.role)}</p>
                <p className="text-[11px] text-navy/50 font-mono truncate mt-0.5">{user?.email || 'superadmin@villzone.com'}</p>
                {user?.username && <p className="text-[11px] text-glacier font-mono font-bold mt-0.5">@{user.username}</p>}
              </div>

              {(user?.role === 'SUPER_ADMIN' || user?.role === 'OWNER_ADMIN') && (
                <button
                  onClick={openProfileModal}
                  className="w-full text-left px-4 py-2.5 text-xs font-bold text-navy hover:bg-workspace transition-colors flex items-center gap-2"
                >
                  <User className="w-3.5 h-3.5 text-glacier" />
                  <span>My Username & Password</span>
                </button>
              )}

              <div className="border-t border-navy/10 my-1"></div>

              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 transition-colors flex items-center gap-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* My Profile & Change Password Modal */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-navy/80 backdrop-blur-sm">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-navy/10 w-full max-w-md p-5 sm:p-6 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-navy/10 mb-4">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-navy">My Username & Password</h3>
                <p className="text-xs text-navy/60 font-medium">{getRoleLabel(user?.role)}</p>
              </div>
              <button onClick={() => setUserModalOpen(false)} className="p-1.5 rounded-lg text-navy/40 hover:text-navy hover:bg-navy/5 shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalSuccess && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>{modalSuccess}</span>
              </div>
            )}

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs font-bold text-navy">
              <div>
                <label className="block text-navy/70 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={profileData.fullName}
                  onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy"
                />
              </div>

              <div>
                <label className="block text-navy/70 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy"
                />
              </div>

              <div>
                <label className="block text-navy/70 mb-1">Username (Editable Identifier)</label>
                <input
                  type="text"
                  value={profileData.username}
                  onChange={(e) => setProfileData({ ...profileData, username: e.target.value })}
                  placeholder="Enter custom username"
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy font-mono"
                />
                <p className="text-[10px] text-navy/50 font-medium mt-1">You can log in using either your email or this username.</p>
              </div>

              <div className="pt-2 border-t border-navy/10 space-y-3">
                <h4 className="text-xs font-extrabold text-navy uppercase tracking-wider">Change Password (Optional)</h4>

                <div>
                  <label className="block text-navy/70 mb-1">Current (Old) Password</label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={profileData.currentPassword}
                      onChange={(e) => setProfileData({ ...profileData, currentPassword: e.target.value })}
                      placeholder="Required to set new password"
                      className="w-full pl-3.5 pr-10 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/40 hover:text-navy"
                    >
                      {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-navy/70 mb-1">New Password (Min 8 Characters)</label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      minLength={8}
                      value={profileData.newPassword}
                      onChange={(e) => setProfileData({ ...profileData, newPassword: e.target.value })}
                      placeholder="Enter new strong password"
                      className="w-full pl-3.5 pr-10 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/40 hover:text-navy"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-workspace text-navy font-extrabold text-xs hover:bg-navy/5"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2.5 rounded-xl bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs shadow-md border border-lemon/60 disabled:opacity-50"
                >
                  {modalLoading ? 'Saving...' : 'Save Username & Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
