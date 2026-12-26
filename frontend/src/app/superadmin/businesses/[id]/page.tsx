'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Building2,
  GitBranch,
  Users,
  Shield,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Sliders,
  Edit,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Layers,
  X,
  Lock,
  Eye,
  EyeOff,
  UserCheck
} from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function BusinessDetailPage() {
  const params = useParams();
  const router = useRouter();
  const businessId = params.id as string;

  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Limit modal state
  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [newLimit, setNewLimit] = useState<number>(1);

  // User edit modal state
  const [editUserModalOpen, setEditUserModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const [editUserData, setEditUserData] = useState({
    fullName: '',
    email: '',
    username: '',
  });

  const [newPassword, setNewPassword] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const fetchBusinessDetails = async () => {
    try {
      setLoading(true);
      const res = await apiRequest(`/super-admin/businesses/${businessId}`);
      setBusiness(res.data);
      setNewLimit(res.data.branchLimit || 1);
    } catch (err: any) {
      setError(err.message || 'Failed to load business details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (businessId) {
      fetchBusinessDetails();
    }
  }, [businessId]);

  const handleUpdateLimit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setModalLoading(true);

    try {
      await apiRequest(`/super-admin/businesses/${businessId}/branch-limit`, {
        method: 'PATCH',
        body: JSON.stringify({ branchLimit: newLimit }),
      });

      setSuccessMsg(`Branch limit updated to ${newLimit} successfully!`);
      setLimitModalOpen(false);
      fetchBusinessDetails();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to update limit.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleStatusChange = async (status: string) => {
    try {
      await apiRequest(`/super-admin/businesses/${businessId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });

      setSuccessMsg(`Business status set to ${status} successfully!`);
      fetchBusinessDetails();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  const openEditUserModal = (u: any) => {
    setSelectedUser(u);
    setEditUserData({
      fullName: u.fullName || '',
      email: u.email || '',
      username: u.username || '',
    });
    setModalError('');
    setEditUserModalOpen(true);
  };

  const handleEditUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setModalLoading(true);

    try {
      const targetUserId = typeof selectedUser === 'string' ? selectedUser : (selectedUser?.id || selectedUser?._id || '');
      await apiRequest(`/users/${targetUserId}`, {
        method: 'PUT',
        body: JSON.stringify(editUserData),
      });

      setSuccessMsg(`User ${editUserData.fullName} updated successfully!`);
      setEditUserModalOpen(false);
      fetchBusinessDetails();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to update user profile.');
    } finally {
      setModalLoading(false);
    }
  };

  const openPasswordModal = (u: any) => {
    setSelectedUser(u);
    setNewPassword('');
    setUsernameInput(u.username || '');
    setShowPassword(false);
    setModalError('');
    setPasswordModalOpen(true);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setModalLoading(true);

    if (!newPassword || newPassword.length < 8) {
      setModalError('Password must be at least 8 characters long.');
      setModalLoading(false);
      return;
    }

    try {
      const targetUserId = typeof selectedUser === 'string' ? selectedUser : (selectedUser?.id || selectedUser?._id || '');
      await apiRequest(`/users/${targetUserId}/reset-password`, {
        method: 'POST',
        body: JSON.stringify({ newPassword, username: usernameInput || undefined }),
      });

      setSuccessMsg(`Username and password for ${selectedUser.fullName || selectedUser.email} updated successfully!`);
      setPasswordModalOpen(false);
      setNewPassword('');
      fetchBusinessDetails();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to update user password.');
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) {
    return <div className="p-12 text-center text-xs font-bold text-navy/40">Loading business account details...</div>;
  }

  if (error || !business) {
    return (
      <div className="p-6 bg-red-50 border border-red-200 rounded-3xl text-red-700 text-xs font-bold flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error || 'Business not found.'}</span>
        </div>
        <Link href="/superadmin/businesses" className="underline shrink-0">Back to list</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-full overflow-hidden">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-navy/10 shadow-sm">
        <div className="flex items-center gap-3 sm:gap-4">
          <Link
            href="/superadmin/businesses"
            className="p-2 sm:p-2.5 rounded-xl bg-workspace text-navy hover:bg-navy/5 transition-colors border border-navy/10 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-extrabold text-navy tracking-tight">{business.name}</h1>
              <span className="px-2.5 py-0.5 rounded font-mono text-xs font-bold bg-navy/5 text-navy border border-navy/10">
                {business.code}
              </span>
            </div>
            <p className="text-xs text-navy/60 font-medium mt-0.5">Contact: {business.contactPerson || 'N/A'}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <span
            className={`px-3 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider ${
              business.status === 'ACTIVE'
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                : business.status === 'INACTIVE'
                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                : 'bg-red-100 text-red-800 border border-red-200'
            }`}
          >
            {business.status}
          </span>

          <button
            onClick={() => setLimitModalOpen(true)}
            className="px-3.5 sm:px-4 py-2 rounded-xl bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs shadow-sm border border-lemon/60 flex items-center gap-1.5"
          >
            <Sliders className="w-4 h-4" />
            <span>Adjust Branch Limit</span>
          </button>

          <Link
            href={`/superadmin/roles?companyId=${businessId}`}
            className="px-3.5 sm:px-4 py-2 rounded-xl bg-workspace hover:bg-navy/10 text-navy font-extrabold text-xs shadow-sm border border-navy/15 flex items-center gap-1.5"
          >
            <Shield className="w-4 h-4 text-glacier" />
            <span>Role & Login Limits</span>
          </Link>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg('')} className="text-emerald-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 3 Metric Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-navy/10 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-navy/60 uppercase tracking-wider">Branch Limit</span>
            <GitBranch className="w-5 h-5 text-glacier shrink-0" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy">{business.branchLimit} Branches</p>
          <p className="text-[11px] sm:text-xs text-navy/50 font-medium">Permitted creation quota assigned by Super Admin</p>
        </div>

        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-navy/10 shadow-sm space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-navy/60 uppercase tracking-wider">Used Branch Slots</span>
            <Layers className="w-5 h-5 text-navy shrink-0" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-navy">{business.currentBranchCount} Created</p>
          <p className="text-[11px] sm:text-xs text-navy/50 font-medium">Active branches registered under this business</p>
        </div>

        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-navy/10 shadow-sm space-y-2 col-span-1 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-navy/60 uppercase tracking-wider">Available Branch Slots</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-700">{business.availableBranchSlots} Open</p>
          <p className="text-[11px] sm:text-xs text-navy/50 font-medium">Remaining branch slots available to be created</p>
        </div>
      </div>

      {/* Details & Actions Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Business Profile Details */}
        <div className="lg:col-span-2 bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-navy/10 shadow-sm space-y-6">
          <h2 className="font-extrabold text-sm sm:text-base text-navy uppercase tracking-wider border-b border-navy/10 pb-3">
            Business Account Information
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-xs font-semibold">
            <div className="flex items-center gap-3 p-3.5 bg-workspace rounded-2xl border border-navy/10">
              <Mail className="w-4 h-4 text-glacier shrink-0" />
              <div className="min-w-0">
                <p className="text-navy/50 font-bold">Email Address</p>
                <p className="text-navy font-extrabold truncate">{business.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 bg-workspace rounded-2xl border border-navy/10">
              <Phone className="w-4 h-4 text-glacier shrink-0" />
              <div className="min-w-0">
                <p className="text-navy/50 font-bold">Mobile / Contact</p>
                <p className="text-navy font-extrabold truncate">{business.contactNumber || 'N/A'}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 bg-workspace rounded-2xl border border-navy/10">
              <Users className="w-4 h-4 text-glacier shrink-0" />
              <div className="min-w-0">
                <p className="text-navy/50 font-bold">Contact Person</p>
                <p className="text-navy font-extrabold truncate">{business.contactPerson || 'N/A'}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 bg-workspace rounded-2xl border border-navy/10">
              <MapPin className="w-4 h-4 text-glacier shrink-0" />
              <div className="min-w-0">
                <p className="text-navy/50 font-bold">Registered Address</p>
                <p className="text-navy font-extrabold truncate">{business.registeredAddress || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Business Status Lifecycle Actions */}
          <div className="p-4 sm:p-5 bg-workspace rounded-2xl border border-navy/10 space-y-3">
            <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider">Super Admin Account Lifecycle Controls</h3>
            <p className="text-xs text-navy/60 font-medium">
              Change status to control business access. Deactivating blocks logins while preserving data.
            </p>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-3 pt-1">
              <button
                onClick={() => handleStatusChange('ACTIVE')}
                disabled={business.status === 'ACTIVE'}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-sm disabled:opacity-40"
              >
                Set ACTIVE
              </button>
              <button
                onClick={() => handleStatusChange('INACTIVE')}
                disabled={business.status === 'INACTIVE'}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs shadow-sm disabled:opacity-40"
              >
                Set INACTIVE
              </button>
              <button
                onClick={() => handleStatusChange('DEACTIVATED')}
                disabled={business.status === 'DEACTIVATED'}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs shadow-sm disabled:opacity-40"
              >
                Set DEACTIVATED
              </button>
            </div>
          </div>
        </div>

        {/* Business Users Management */}
        <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-navy/10 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-navy/10 pb-3">
            <h2 className="font-extrabold text-sm sm:text-base text-navy uppercase tracking-wider">
              Business Users ({business.users?.length || 0})
            </h2>
            <UserCheck className="w-4 h-4 text-glacier" />
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto">
            {business.users?.length === 0 ? (
              <p className="text-xs text-navy/40 font-medium p-4 text-center">No users registered for this business yet.</p>
            ) : (
              business.users?.map((u: any) => (
                <div key={u.id || u._id} className="p-3.5 rounded-2xl bg-workspace border border-navy/10 text-xs flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-extrabold text-navy text-xs sm:text-sm">{u.fullName}</p>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-navy/5 text-navy border border-navy/10 shrink-0">
                        {u.role.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-navy/60 font-medium truncate mt-0.5">{u.email}</p>
                    {u.username && <p className="text-navy/50 font-mono text-[11px] mt-0.5">@{u.username}</p>}
                  </div>

                  {/* Super Admin Actions for this Business User */}
                  <div className="flex items-center gap-2 pt-2 border-t border-navy/10">
                    <button
                      onClick={() => openEditUserModal(u)}
                      className="flex-1 py-1.5 px-2.5 rounded-lg bg-glacier/15 hover:bg-glacier text-navy font-extrabold text-[11px] flex items-center justify-center gap-1 transition-colors"
                      title="Edit User Profile"
                    >
                      <Edit className="w-3.5 h-3.5 shrink-0" />
                      <span>Edit User</span>
                    </button>
                    <button
                      onClick={() => openPasswordModal(u)}
                      className="flex-1 py-1.5 px-2.5 rounded-lg bg-lemon/30 hover:bg-lemon text-navy font-extrabold text-[11px] border border-lemon/60 flex items-center justify-center gap-1 transition-colors"
                      title="Set / Reset User Password"
                    >
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                      <span>Set Password</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Registered Branches List */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-navy/10 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4">
          <h2 className="font-extrabold text-sm sm:text-base text-navy">Registered Branches ({business.branches?.length || 0})</h2>
          <span className="text-xs font-extrabold text-navy/60">
            Current: {business.currentBranchCount} / Limit: {business.branchLimit}
          </span>
        </div>

        {business.branches?.length === 0 ? (
          <div className="p-8 text-center text-xs text-navy/40 font-medium bg-workspace rounded-2xl">
            No branches created yet under this business account.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {business.branches?.map((branch: any) => (
              <div key={branch.id} className="p-4 rounded-2xl bg-workspace border border-navy/10 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-navy text-xs sm:text-sm truncate">{branch.name}</span>
                  <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-navy/5 text-navy font-bold shrink-0">
                    {branch.code}
                  </span>
                </div>
                <p className="text-navy/60 font-medium truncate">{branch.city ? `${branch.city}, ${branch.state || ''}` : branch.address || 'Address N/A'}</p>
                <div className="flex items-center justify-between pt-1 border-t border-navy/5">
                  <span className="text-[10px] font-bold text-navy/50 uppercase">{branch.type}</span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Active
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Adjust Branch Limit Modal */}
      {limitModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-navy/80 backdrop-blur-sm">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-navy/10 w-full max-w-md p-5 sm:p-6 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-navy/10 mb-4">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-navy">Adjust Branch Limit</h3>
                <p className="text-xs text-navy/60 font-medium">{business.name}</p>
              </div>
              <button onClick={() => setLimitModalOpen(false)} className="p-1.5 rounded-lg text-navy/40 hover:text-navy hover:bg-navy/5 shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleUpdateLimit} className="space-y-4">
              <div className="p-3 bg-workspace rounded-xl border border-navy/10 text-xs space-y-1">
                <p className="text-navy/70">Current Branches Created: <strong className="text-navy font-extrabold">{business.currentBranchCount}</strong></p>
                <p className="text-navy/70">Current Limit: <strong className="text-navy font-extrabold">{business.branchLimit}</strong></p>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">
                  New Branch Limit
                </label>
                <input
                  type="number"
                  min={business.currentBranchCount || 1}
                  value={newLimit}
                  onChange={(e) => setNewLimit(parseInt(e.target.value, 10) || 1)}
                  className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-sm font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  required
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setLimitModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-workspace text-navy font-extrabold text-xs hover:bg-navy/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2.5 rounded-xl bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs shadow-md border border-lemon/60 disabled:opacity-50"
                >
                  {modalLoading ? 'Updating...' : 'Save Limit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editUserModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-navy/80 backdrop-blur-sm">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-navy/10 w-full max-w-md p-5 sm:p-6 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-navy/10 mb-4">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-navy">Edit User Profile</h3>
                <p className="text-xs text-navy/60 font-medium">Role: {selectedUser.role.replace('_', ' ')}</p>
              </div>
              <button onClick={() => setEditUserModalOpen(false)} className="p-1.5 rounded-lg text-navy/40 hover:text-navy hover:bg-navy/5 shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleEditUserSubmit} className="space-y-4 text-xs font-bold text-navy">
              <div>
                <label className="block text-navy/70 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editUserData.fullName}
                  onChange={(e) => setEditUserData({ ...editUserData, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy"
                />
              </div>

              <div>
                <label className="block text-navy/70 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={editUserData.email}
                  onChange={(e) => setEditUserData({ ...editUserData, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy"
                />
              </div>

              <div>
                <label className="block text-navy/70 mb-1">Username / Login Identifier</label>
                <input
                  type="text"
                  value={editUserData.username}
                  onChange={(e) => setEditUserData({ ...editUserData, username: e.target.value })}
                  placeholder="Optional username"
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy font-mono"
                />
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditUserModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-workspace text-navy font-extrabold text-xs hover:bg-navy/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2.5 rounded-xl bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs shadow-md border border-lemon/60 disabled:opacity-50"
                >
                  {modalLoading ? 'Saving...' : 'Update User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Set / Reset User Password Modal */}
      {passwordModalOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-navy/80 backdrop-blur-sm">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-navy/10 w-full max-w-md p-5 sm:p-6 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-navy/10 mb-4">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-navy">Set / Reset User Password</h3>
                <p className="text-xs text-navy/60 font-medium">User: {selectedUser.fullName || selectedUser.email}</p>
              </div>
              <button onClick={() => setPasswordModalOpen(false)} className="p-1.5 rounded-lg text-navy/40 hover:text-navy hover:bg-navy/5 shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs font-bold text-navy">
              <div>
                <label className="block text-navy/70 mb-1">Username (Login Identifier)</label>
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="Optional username (leave empty if unassigned)"
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy font-mono"
                />
              </div>

              <div>
                <label className="block text-navy/70 mb-1">New Password (Min 8 Characters)</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new strong password"
                    className="w-full pl-3.5 pr-10 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/40 hover:text-navy"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-900 font-medium leading-relaxed">
                <strong>Super Admin Notice:</strong> Resetting this user password will take effect immediately. The user will be able to log in with this new password.
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPasswordModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-workspace text-navy font-extrabold text-xs hover:bg-navy/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2.5 rounded-xl bg-navy text-white font-extrabold text-xs shadow-md hover:bg-navy-light disabled:opacity-50"
                >
                  {modalLoading ? 'Saving...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
