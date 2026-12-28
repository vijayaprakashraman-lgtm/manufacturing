'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Shield,
  PlusCircle,
  Edit2,
  Users,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowLeft,
  Lock,
  UserCheck,
  Building2
} from 'lucide-react';
import { apiRequest } from '@/services/api';

interface RoleConfig {
  id: string;
  roleKey: string;
  displayName: string;
  categoryKey: string;
  accountLimit: number;
  maxLoginLimit: number;
  description?: string;
  isSystemRole: boolean;
  isActive?: boolean;
  activeUserCount?: number;
}

export default function RoleManagementPage() {
  const [roles, setRoles] = useState<RoleConfig[]>([]);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleConfig | null>(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    displayName: '',
    roleKey: '',
    categoryKey: '',
    accountLimit: '0',
    maxLoginLimit: '0',
    description: '',
  });

  useEffect(() => {
    const loadBusinesses = async () => {
      try {
        const res = await apiRequest('/super-admin/businesses?limit=500');
        setBusinesses(res.data?.businesses || []);
      } catch (err) {}
    };
    loadBusinesses();
  }, []);

  const fetchRoles = async (companyId = selectedCompanyId) => {
    try {
      setLoading(true);
      setErrorMsg('');
      const endpoint = companyId
        ? `/super-admin/roles?companyId=${companyId}&includeInactive=true`
        : '/super-admin/roles?includeInactive=true';
      const res = await apiRequest(endpoint);
      setRoles(res.data?.roles || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch roles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles(selectedCompanyId);
  }, [selectedCompanyId]);

  const handleOpenAddModal = () => {
    setEditingRole(null);
    setFormData({
      displayName: '',
      roleKey: '',
      categoryKey: '',
      accountLimit: '0',
      maxLoginLimit: '0',
      description: '',
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (role: RoleConfig) => {
    setEditingRole(role);
    setFormData({
      displayName: role.displayName,
      roleKey: role.roleKey,
      categoryKey: role.categoryKey,
      accountLimit: String(role.accountLimit || 0),
      maxLoginLimit: String(role.maxLoginLimit || 0),
      description: role.description || '',
    });
    setModalError('');
    setIsModalOpen(true);
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.displayName) {
      setModalError('Display name is required.');
      return;
    }

    setModalError('');
    setModalLoading(true);

    try {
      if (editingRole) {
        // Update existing role limits
        await apiRequest(`/super-admin/roles/${editingRole.id}`, {
          method: 'PUT',
          body: JSON.stringify({
            displayName: formData.displayName,
            accountLimit: parseInt(formData.accountLimit || '0', 10),
            maxLoginLimit: parseInt(formData.maxLoginLimit || '0', 10),
            description: formData.description,
          }),
        });
        setSuccessMsg(`Role '${formData.displayName}' limits updated successfully!`);
      }

      setIsModalOpen(false);
      fetchRoles();
    } catch (err: any) {
      setModalError(err.message || 'Failed to save role');
    } finally {
      setModalLoading(false);
    }
  };

  const handleToggleRoleStatus = async (role: RoleConfig) => {
    const newStatus = !(role.isActive !== false);
    try {
      await apiRequest(`/super-admin/roles/${role.id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: newStatus }),
      });
      setSuccessMsg(`Role '${role.displayName}' ${newStatus ? 'activated' : 'deactivated'} successfully.`);
      fetchRoles();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to toggle role status.');
    }
  };

  const handleDeleteRole = async (role: RoleConfig) => {
    if (!window.confirm(`Are you sure you want to delete role '${role.displayName}'?`)) return;

    try {
      await apiRequest(`/super-admin/roles/${role.id}`, { method: 'DELETE' });
      setSuccessMsg(`Role '${role.displayName}' deleted.`);
      fetchRoles();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to delete role');
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 max-w-full">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Link href="/superadmin" className="text-navy/50 hover:text-navy flex items-center gap-1 text-xs font-bold">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Command Center</span>
            </Link>
          </div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3.5 py-1.5 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <Shield className="w-3.5 h-3.5 text-navy" />
            <span>Role & Account Limits Control</span>
          </div>
          <h1 className="text-2xl font-black text-navy tracking-tight">Role Management & Login Limits</h1>
        </div>
      </div>

      {/* Business Filter Selector Bar */}
      <div className="bg-white p-4 rounded-2xl border border-navy/10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-glacier" />
          <div>
            <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider">Select Business / Tenant Scope</h3>
            <p className="text-[11px] text-navy/60 font-semibold">Configure role limits specifically per business account or system-wide defaults.</p>
          </div>
        </div>

        <select
          value={selectedCompanyId}
          onChange={(e) => setSelectedCompanyId(e.target.value)}
          className="px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier min-w-[240px]"
        >
          <option value="">🌐 Global System Default Roles</option>
          {businesses.map((b) => (
            <option key={b.id} value={b.id}>
              🏢 {b.name} ({b.code})
            </option>
          ))}
        </select>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg('')} className="text-emerald-800 font-bold">✕</button>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg('')} className="text-red-700 font-bold">✕</button>
        </div>
      )}

      {/* Roles Grid Table Card */}
      <div className="bg-white rounded-3xl border border-navy/10 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-glacier" />
            <span>Active Roles & Login Limits</span>
          </h2>
          <span className="text-xs font-extrabold text-navy/50 bg-workspace px-3 py-1 rounded-full">
            {roles.length} System & Custom Roles
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[850px]">
            <thead>
              <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
                <th className="py-3.5 px-5">Role Display Name</th>
                <th className="py-3.5 px-5">Role Key</th>
                <th className="py-3.5 px-5">Status (Toggle)</th>
                <th className="py-3.5 px-5">Active Accounts</th>
                <th className="py-3.5 px-5">Max Account Limit</th>
                <th className="py-3.5 px-5">Allowed Device Limit</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10 text-xs font-semibold">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-navy/40">Loading roles & account limits...</td>
                </tr>
              ) : roles.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-navy/40">No role configurations found.</td>
                </tr>
              ) : (
                roles.map((r) => {
                  const limitReached = r.accountLimit > 0 && (r.activeUserCount || 0) >= r.accountLimit;
                  const isActiveRole = r.isActive !== false;
                  return (
                    <tr key={r.id} className={`transition-colors ${isActiveRole ? 'hover:bg-glacier/5' : 'bg-gray-50/60 opacity-75'}`}>
                      <td className="py-3.5 px-5 font-black text-navy">
                        <div className="flex items-center gap-2">
                          <span>{r.displayName}</span>
                          {r.isSystemRole && (
                            <span className="text-[9px] font-extrabold bg-navy/10 text-navy px-2 py-0.5 rounded-full uppercase">
                              System Core
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-5 font-mono text-navy/70">{r.roleKey}</td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleRoleStatus(r)}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                              isActiveRole ? 'bg-emerald-500' : 'bg-gray-300'
                            }`}
                            title={isActiveRole ? "Click to Deactivate Role" : "Click to Activate Role"}
                          >
                            <span
                              className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                                isActiveRole ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                          <span className={`text-[11px] font-extrabold ${isActiveRole ? 'text-emerald-700' : 'text-gray-500'}`}>
                            {isActiveRole ? 'Active' : 'Deactivated'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 font-bold">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] ${
                          limitReached ? 'bg-red-100 text-red-700 font-extrabold' : 'bg-emerald-50 text-emerald-800'
                        }`}>
                          {r.activeUserCount || 0} Users
                        </span>
                      </td>
                      <td className="py-3.5 px-5 font-extrabold">
                        {r.accountLimit > 0 ? (
                          <span className="text-navy">{r.accountLimit} Accounts</span>
                        ) : (
                          <span className="text-navy/40 font-normal">Unlimited</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 font-extrabold">
                        {r.maxLoginLimit > 0 ? (
                          <span className="text-glacier">{r.maxLoginLimit} {r.maxLoginLimit === 1 ? 'Device' : 'Devices'}</span>
                        ) : (
                          <span className="text-navy/40 font-normal">Unlimited Devices</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleOpenEditModal(r)}
                            className="px-3 py-1.5 bg-workspace hover:bg-navy/10 text-navy font-extrabold text-xs rounded-xl border border-navy/15 transition-all flex items-center gap-1.5"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-navy" />
                            <span>Edit Limits</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Role Limits Modal */}
      {isModalOpen && editingRole && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 border border-navy/10 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-navy/10">
              <h3 className="text-base font-extrabold text-navy">
                Edit Limits for '{editingRole.displayName}'
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-navy/40 hover:text-navy font-bold">✕</button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSaveRole} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                  Role Display Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.displayName}
                  onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                  placeholder="e.g. Quality Inspector, Supervisor"
                  className="w-full p-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                />
              </div>

              {!editingRole && (
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                    Role Key (Optional)
                  </label>
                  <input
                    type="text"
                    value={formData.roleKey}
                    onChange={(e) => setFormData({ ...formData, roleKey: e.target.value })}
                    placeholder="e.g. QUALITY_INSPECTOR (auto-generated if empty)"
                    className="w-full p-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-mono font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                    Max Account Limit
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.accountLimit}
                    onChange={(e) => setFormData({ ...formData, accountLimit: e.target.value })}
                    placeholder="0 = Unlimited"
                    className="w-full p-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                  />
                  <span className="text-[10px] text-navy/50 font-semibold block mt-0.5">
                    Max user accounts allowed for this role in this business (0 = Unlimited)
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                    Allowed Device Limit
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formData.maxLoginLimit}
                    onChange={(e) => setFormData({ ...formData, maxLoginLimit: e.target.value })}
                    placeholder="0 = Unlimited"
                    className="w-full p-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                  />
                  <span className="text-[10px] text-navy/50 font-semibold block mt-0.5">
                    Max simultaneous devices a user can log in with (0 = Unlimited devices)
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Responsibilities or access notes..."
                  className="w-full p-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-navy/10">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60"
                >
                  {modalLoading ? 'Saving...' : 'Save Role Configuration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
