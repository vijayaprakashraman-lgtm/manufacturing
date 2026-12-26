'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  User,
  MapPin,
  Phone,
  Mail,
  Calendar,
  Building2,
  ShieldCheck,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Link as LinkIcon,
  Edit,
  Lock,
  X,
  AlertCircle,
  Eye,
  EyeOff,
  History,
  FileText
} from 'lucide-react';
import { apiRequest } from '@/services/api';

interface EmployeeDetail {
  id: string;
  employeeId: string;
  fullName: string;
  phoneNumber?: string;
  email?: string;
  address?: string;
  dateOfJoining: string;
  category: string;
  status: string;
  designation?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  notes?: string;
  locationId?: any;
  location?: { id: string; name: string; code: string; type: string };
  company?: { id: string; name: string };
  userId?: any;
  user?: { id: string; email: string; username?: string; role: string; isActive: boolean };
}

export default function EmployeeDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [employee, setEmployee] = useState<EmployeeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [modalError, setModalError] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  const [currentUserRole, setCurrentUserRole] = useState<string>('');

  // Link User modal
  const [usersList, setUsersList] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);

  // Edit Employee modal
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [employeeHistory, setEmployeeHistory] = useState<any[]>([]);
  const [editReason, setEditReason] = useState('');
  const [locations, setLocations] = useState<any[]>([]);
  const [editFormData, setEditFormData] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    category: 'PRODUCTION_WORKER',
    designation: '',
    locationId: '',
  });

  // Password reset modal
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const fetchEmployee = async () => {
    try {
      setLoading(true);
      const res = await apiRequest(`/employees/${id}`);
      setEmployee(res.data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch employee details');
    } finally {
      setLoading(false);
    }
  };

  const fetchAuxData = async () => {
    try {
      const [userRes, locRes] = await Promise.all([
        apiRequest('/users'),
        apiRequest('/locations'),
      ]);
      setUsersList(userRes.data.users || []);
      setLocations(locRes.data.locations || []);
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        setCurrentUserRole(u.role || '');
      } catch (e) {}
    }
    if (id) {
      fetchEmployee();
      fetchAuxData();
    }
  }, [id]);

  const handleLinkUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setModalLoading(true);
    try {
      await apiRequest(`/employees/${id}/link-user`, {
        method: 'POST',
        body: JSON.stringify({ userId: selectedUserId }),
      });
      setSuccessMsg('User account linked successfully.');
      setIsLinkModalOpen(false);
      fetchEmployee();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to link user account');
    } finally {
      setModalLoading(false);
    }
  };

  const openEditModal = () => {
    if (!employee) return;
    setEditFormData({
      fullName: employee.fullName || '',
      phoneNumber: employee.phoneNumber || '',
      email: employee.email || '',
      category: employee.category || 'PRODUCTION_WORKER',
      designation: employee.designation || '',
      locationId: employee.location?.id || (employee as any).locationId?._id || (employee as any).locationId || '',
    });
    setEditReason('');
    setModalError('');
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editReason.trim()) {
      setModalError('Reason for edit is required.');
      return;
    }

    setModalError('');
    setModalLoading(true);

    try {
      await apiRequest(`/employees/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...editFormData,
          editReason: editReason.trim(),
        }),
      });

      setSuccessMsg(`Employee profile updated with reason logged!`);
      setIsEditModalOpen(false);
      setEditReason('');
      fetchEmployee();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to update employee profile.');
    } finally {
      setModalLoading(false);
    }
  };

  const openHistoryModal = async () => {
    if (!employee) return;
    setModalError('');
    setIsHistoryModalOpen(true);
    setEmployeeHistory([]);
    try {
      const res = await apiRequest(`/employees/${id}/history`);
      setEmployeeHistory(res.data?.history || []);
    } catch (err: any) {
      setModalError(err.message || 'Failed to fetch edit history.');
    }
  };

  const openPasswordModal = () => {
    if (!employee) return;
    setNewPassword('');
    setUsernameInput(employee.user?.username || '');
    setShowPassword(false);
    setModalError('');
    setIsPasswordModalOpen(true);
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
      const rawUser = employee?.user || employee?.userId;
      let targetUserId = '';
      if (rawUser) {
        if (typeof rawUser === 'string') {
          targetUserId = rawUser;
        } else if (typeof rawUser === 'object' && rawUser !== null) {
          targetUserId = (rawUser as any).id || (rawUser as any)._id || '';
        }
      }

      if (targetUserId) {
        await apiRequest(`/users/${targetUserId}/reset-password`, {
          method: 'POST',
          body: JSON.stringify({ newPassword, username: usernameInput || undefined }),
        });
        setSuccessMsg(`Username and password for ${employee?.fullName} updated successfully!`);
      } else {
        const email = employee?.email || `${usernameInput}@villzone.local`;
        const userRes = await apiRequest('/users', {
          method: 'POST',
          body: JSON.stringify({
            fullName: employee?.fullName,
            email,
            username: usernameInput || undefined,
            password: newPassword,
            role: employee?.category === 'BRANCH_MANAGER' ? 'BRANCH_MANAGER' :
                  employee?.category === 'MARKETING_EMPLOYEE' ? 'MARKETING_EMPLOYEE' : 'PRODUCTION_WORKER',
            locationId: employee?.location?.id || (employee as any)?.locationId,
          }),
        });

        if (userRes.data?.id) {
          await apiRequest(`/employees/${id}/link-user`, {
            method: 'POST',
            body: JSON.stringify({ userId: userRes.data.id }),
          });
        }
        setSuccessMsg(`User login created and password set for ${employee?.fullName}!`);
      }

      setIsPasswordModalOpen(false);
      fetchEmployee();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to update user password.');
    } finally {
      setModalLoading(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-navy/50 font-semibold">Loading employee profile...</div>;
  }

  if (!employee) {
    return <div className="p-8 text-center text-red-600 font-bold">Employee not found.</div>;
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto max-w-full overflow-hidden">
      {/* Back Button */}
      <button
        onClick={() => router.push('/employees')}
        className="flex items-center gap-2 text-xs font-bold text-glacier hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Employee Directory</span>
      </button>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-navy via-navy to-navy-light rounded-3xl p-6 sm:p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-white/10">
        <div className="flex items-center gap-5">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-lemon text-navy flex items-center justify-center font-extrabold text-xl sm:text-2xl shadow-2xl shrink-0 border border-navy/20">
            {employee.fullName.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-lemon text-navy text-xs font-extrabold mb-2 border border-lemon/60 shadow-sm">
              <User className="w-3.5 h-3.5 text-navy" />
              <span>{employee.category.replace('_', ' ')}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">{employee.fullName}</h1>
            <p className="text-white/80 text-xs mt-1 font-medium">ID: <strong className="text-white font-mono">{employee.employeeId}</strong> | Designation: <span className="text-lemon font-bold">{employee.designation || 'Not specified'}</span></p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {(currentUserRole === 'SUPER_ADMIN' || currentUserRole === 'OWNER_ADMIN') && (
            <>
              <button
                onClick={openEditModal}
                className="px-4 py-2 rounded-xl bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs shadow-sm border border-lemon/60 flex items-center gap-1.5 transition-all"
              >
                <Edit className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>

              <button
                onClick={openPasswordModal}
                className="px-4 py-2 rounded-xl bg-glacier/20 hover:bg-glacier text-white hover:text-navy font-extrabold text-xs shadow-sm border border-glacier/40 flex items-center gap-1.5 transition-all"
              >
                <Lock className="w-4 h-4" />
                <span>{employee.user ? 'Reset Password' : 'Set Password'}</span>
              </button>
            </>
          )}

          <button
            onClick={openHistoryModal}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-extrabold text-xs shadow-sm border border-white/20 flex items-center gap-1.5 transition-all"
          >
            <History className="w-4 h-4 text-lemon" />
            <span>View Edit History</span>
          </button>

          <span className={`px-4 py-2 rounded-full text-xs font-extrabold ${
            employee.status === 'ACTIVE' ? 'bg-emerald-600 text-white' : 'bg-red-600 text-white'
          }`}>
            {employee.status}
          </span>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg('')} className="text-emerald-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!isLinkModalOpen && !isEditModalOpen && !isPasswordModalOpen && errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Profile Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-navy/10 space-y-6">
          <h2 className="text-base font-extrabold text-navy pb-3 border-b border-navy/10">Employment & Personal Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Phone Number</h3>
              <div className="flex items-center gap-2 text-sm text-navy/80 font-medium">
                <Phone className="w-4 h-4 text-glacier" />
                <span>{employee.phoneNumber || 'Not specified'}</span>
              </div>
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Email Address</h3>
              <div className="flex items-center gap-2 text-sm text-navy/80 font-medium">
                <Mail className="w-4 h-4 text-glacier" />
                <span>{employee.email || 'Not specified'}</span>
              </div>
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Assigned Location</h3>
              <div className="flex items-center gap-2 text-sm text-navy/80 font-medium">
                <MapPin className="w-4 h-4 text-glacier" />
                <span>{employee.location?.name || 'Unassigned'} {employee.location?.type ? `(${employee.location.type.replace('_', ' ')})` : ''}</span>
              </div>
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Date of Joining</h3>
              <div className="flex items-center gap-2 text-sm text-navy/80 font-medium">
                <Calendar className="w-4 h-4 text-glacier" />
                <span>{new Date(employee.dateOfJoining).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Physical Address</h3>
            <p className="text-sm text-navy/80 font-medium">{employee.address || 'Not specified'}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-navy/10">
            <div>
              <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Emergency Contact Name</h3>
              <p className="text-sm text-navy/80 font-medium">{employee.emergencyContactName || 'Not specified'}</p>
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Emergency Contact Phone</h3>
              <p className="text-sm text-navy/80 font-medium">{employee.emergencyContactPhone || 'Not specified'}</p>
            </div>
          </div>
        </div>

        {/* User Account Integration Box */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-navy/10 space-y-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-extrabold text-navy pb-3 border-b border-navy/10 mb-4">Linked User Account</h2>
            {employee.user ? (
              <div className="p-4 rounded-2xl bg-workspace border border-navy/10 space-y-2">
                <div className="flex items-center gap-2 text-navy font-extrabold text-sm">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Account Linked</span>
                </div>
                <p className="text-xs text-navy/70">Email: <strong className="text-navy">{employee.user.email}</strong></p>
                <p className="text-xs text-navy/70">Username: <strong className="text-navy font-mono">{employee.user.username ? `@${employee.user.username}` : 'Not assigned'}</strong></p>
                <p className="text-xs text-navy/70">Password: <strong className="text-navy tracking-wider">••••••••</strong> <span className="text-navy/40">(hashed - use Reset)</span></p>
                <p className="text-xs text-navy/70">Role: <strong className="text-navy">{employee.user.role}</strong></p>
                <p className="text-xs text-navy/70">Status: <strong className="text-emerald-700">{employee.user.isActive ? 'Active' : 'Inactive'}</strong></p>
              </div>
            ) : (
              <div className="text-center py-6 text-navy/40 text-xs space-y-3 font-medium">
                <p>No user account linked to this employee profile.</p>
                <button
                  onClick={() => { setModalError(''); setIsLinkModalOpen(true); }}
                  className="px-4 py-2 bg-lemon text-navy font-extrabold rounded-xl text-xs shadow-md hover:bg-lemon-hover transition-all inline-flex items-center gap-2 border border-lemon/60"
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>Link User Account</span>
                </button>
              </div>
            )}
          </div>

          <div className="space-y-2 pt-2 border-t border-navy/10">
            {(currentUserRole === 'SUPER_ADMIN' || currentUserRole === 'OWNER_ADMIN') && (
              <button
                onClick={openPasswordModal}
                className="w-full py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-sm border border-lemon/60 transition-colors flex items-center justify-center gap-2"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>{employee.user ? 'Reset Password' : 'Set Password'}</span>
              </button>
            )}

            {employee.user && (
              <button
                onClick={() => { setModalError(''); setIsLinkModalOpen(true); }}
                className="w-full py-2 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl transition-colors border border-navy/10"
              >
                Change Linked Account
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Link User Modal */}
      {isLinkModalOpen && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 sm:p-8 border border-navy/10 relative">
            <div className="flex items-center justify-between pb-3 border-b border-navy/10 mb-4">
              <h2 className="text-base font-extrabold text-navy">Link User Account</h2>
              <button onClick={() => setIsLinkModalOpen(false)} className="text-navy/40 hover:text-navy">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleLinkUser} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Select System User</label>
                <select
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  required
                >
                  <option value="">Select User Account</option>
                  {usersList.map((u) => (
                    <option key={u.id} value={u.id}>{u.fullName} ({u.email} - {u.role})</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button
                  type="button"
                  onClick={() => setIsLinkModalOpen(false)}
                  className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60 disabled:opacity-50"
                >
                  {modalLoading ? 'Linking...' : 'Confirm Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Employee Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 relative max-h-[90vh] overflow-y-auto border border-navy/10">
            <div className="flex items-center justify-between pb-3 border-b border-navy/10 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-navy">Edit Employee Profile</h3>
                <p className="text-xs text-navy/60 font-medium">ID: {employee.employeeId}</p>
              </div>
              <button onClick={() => setIsEditModalOpen(false)} className="p-1 text-navy/40 hover:text-navy">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs font-bold text-navy">
              <div>
                <label className="block text-navy/70 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editFormData.fullName}
                  onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-navy/70 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={editFormData.phoneNumber}
                    onChange={(e) => setEditFormData({ ...editFormData, phoneNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy"
                  />
                </div>
                <div>
                  <label className="block text-navy/70 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-navy/70 mb-1">Category</label>
                  <select
                    value={editFormData.category}
                    onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy"
                  >
                    <option value="PRODUCTION_WORKER">Production Worker</option>
                    <option value="MARKETING_EMPLOYEE">Marketing Employee</option>
                    <option value="BRANCH_MANAGER">Branch Manager</option>
                    <option value="OTHER_STAFF">Other Staff</option>
                  </select>
                </div>
                <div>
                  <label className="block text-navy/70 mb-1">Designation</label>
                  <input
                    type="text"
                    value={editFormData.designation}
                    onChange={(e) => setEditFormData({ ...editFormData, designation: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy"
                  />
                </div>
              </div>

              <div>
                <label className="block text-navy/70 mb-1">Assigned Location</label>
                <select
                  value={editFormData.locationId}
                  onChange={(e) => setEditFormData({ ...editFormData, locationId: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy"
                >
                  <option value="">Select Location</option>
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type.replace('_', ' ')})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                  Reason for Edit / Change *
                </label>
                <textarea
                  required
                  rows={2}
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  placeholder="Specify why this profile is being edited (e.g., Promotion, Name correction, Transfer)..."
                  className="w-full p-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-navy/10">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-workspace text-navy font-extrabold text-xs hover:bg-navy/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2.5 rounded-xl bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs shadow-md border border-lemon/60 disabled:opacity-50"
                >
                  {modalLoading ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Set / Reset User Password Modal */}
      {isPasswordModalOpen && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 relative max-h-[90vh] overflow-y-auto border border-navy/10">
            <div className="flex items-center justify-between pb-3 border-b border-navy/10 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-navy">Set / Reset User Password</h3>
                <p className="text-xs text-navy/60 font-medium">Employee: {employee.fullName}</p>
              </div>
              <button onClick={() => setIsPasswordModalOpen(false)} className="p-1 text-navy/40 hover:text-navy">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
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
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy font-mono"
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
                    placeholder="Enter new password"
                    className="w-full pl-3.5 pr-10 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy"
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
                <strong>Account Notice:</strong> Updating these fields will save username <strong>@{usernameInput || 'unspecified'}</strong> and set the new login password for {employee.fullName}.
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-workspace text-navy font-extrabold text-xs hover:bg-navy/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2.5 rounded-xl bg-navy text-white font-extrabold text-xs shadow-md hover:bg-navy-light disabled:opacity-50"
                >
                  {modalLoading ? 'Saving...' : 'Save Username & Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit History Modal */}
      {isHistoryModalOpen && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 relative max-h-[85vh] overflow-y-auto border border-navy/10 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-navy/10">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-glacier" />
                <div>
                  <h3 className="text-base font-extrabold text-navy">Edit History & Reasons</h3>
                  <p className="text-xs text-navy/60 font-medium">Employee: {employee.fullName} ({employee.employeeId})</p>
                </div>
              </div>
              <button onClick={() => setIsHistoryModalOpen(false)} className="p-1 text-navy/40 hover:text-navy font-bold">
                ✕
              </button>
            </div>

            {employeeHistory.length === 0 ? (
              <div className="py-8 text-center text-navy/40 font-semibold text-xs bg-workspace rounded-2xl p-4">
                No past edit history found for this employee profile.
              </div>
            ) : (
              <div className="space-y-3">
                {employeeHistory.map((log: any, idx: number) => (
                  <div key={idx} className="p-4 bg-workspace rounded-2xl border border-navy/10 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-navy/60 text-[11px] font-mono">
                      <span>Edited by: <strong className="text-navy">{log.editedBy || 'Business Owner'}</strong></span>
                      <span>{new Date(log.createdAt).toLocaleString()}</span>
                    </div>
                    {log.details && (
                      <p className="font-extrabold text-navy text-xs">
                        {log.details}
                      </p>
                    )}
                    {log.reason && (
                      <div className="mt-1 p-2.5 bg-lemon/20 rounded-xl border border-lemon/40 text-navy font-medium flex items-start gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-navy shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-extrabold uppercase text-navy/60 block">Reason for Change:</span>
                          <span className="font-bold text-xs">{log.reason}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setIsHistoryModalOpen(false)}
                className="px-5 py-2 bg-navy text-white font-extrabold text-xs rounded-xl shadow-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
