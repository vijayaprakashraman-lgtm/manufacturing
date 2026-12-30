'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { GitBranch, Plus, Search, Building2, CheckCircle2, XCircle, MapPin, Phone, Mail, X, AlertCircle, Pencil, Users, Eye } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { generateDefaultCode, formatCodeInput } from '@/utils/codeGenerator';

interface Branch {
  id: string;
  name: string;
  code: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  contactNumber?: string;
  email?: string;
  isActive: boolean;
  managerId?: { id?: string; _id?: string; fullName: string; email: string } | null;
  employeeCount?: number;
}

export default function BranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [modalError, setModalError] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [managers, setManagers] = useState<any[]>([]);
  const [modalLoading, setModalLoading] = useState(false);
  const [isEmployeesModalOpen, setIsEmployeesModalOpen] = useState(false);
  const [viewingBranch, setViewingBranch] = useState<Branch | null>(null);
  const [branchEmployees, setBranchEmployees] = useState<any[]>([]);
  const [employeesLoading, setEmployeesLoading] = useState(false);
  const [employeesError, setEmployeesError] = useState('');
  const [editFormData, setEditFormData] = useState({
    name: '',
    code: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    contactNumber: '',
    email: '',
    managerId: '',
    isActive: true,
  });

  const [createCodeTouched, setCreateCodeTouched] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    contactNumber: '',
    email: '',
  });

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams();
      query.append('type', 'BRANCH');
      query.append('limit', '100');
      if (search) query.append('search', search);

      const res = await apiRequest(`/locations?${query.toString()}`);
      setBranches(res.data.locations);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch branches');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, [search]);

  const openAddModal = () => {
    setModalError('');
    setErrorMsg('');
    setIsAddModalOpen(true);
  };

  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setErrorMsg('');

    try {
      await apiRequest('/locations', {
        method: 'POST',
        body: JSON.stringify({ ...formData, type: 'BRANCH' }),
      });
      setSuccessMsg('Branch created successfully.');
      setIsAddModalOpen(false);
      setFormData({ name: '', code: '', address: '', city: '', state: '', postalCode: '', country: '', contactNumber: '', email: '' });
      fetchBranches();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to create branch');
    }
  };

  const openEditModal = async (branch: Branch) => {
    setModalError('');
    setErrorMsg('');
    setEditingBranch(branch);
    setEditFormData({
      name: branch.name || '',
      code: branch.code || '',
      address: branch.address || '',
      city: branch.city || '',
      state: branch.state || '',
      postalCode: branch.postalCode || '',
      country: branch.country || '',
      contactNumber: branch.contactNumber || '',
      email: branch.email || '',
      managerId: branch.managerId?.id || branch.managerId?._id || '',
      isActive: branch.isActive,
    });
    setIsEditModalOpen(true);

    try {
      const res = await apiRequest('/users?role=BRANCH_MANAGER&limit=100');
      setManagers(res.data.users || []);
    } catch {
      setManagers([]);
    }
  };

  const handleEditBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBranch) return;
    setModalError('');
    setModalLoading(true);

    try {
      await apiRequest(`/locations/${editingBranch.id}`, {
        method: 'PUT',
        body: JSON.stringify({
          name: editFormData.name,
          code: editFormData.code,
          address: editFormData.address,
          city: editFormData.city,
          state: editFormData.state,
          postalCode: editFormData.postalCode,
          country: editFormData.country,
          contactNumber: editFormData.contactNumber,
          email: editFormData.email,
          managerId: editFormData.managerId || null,
          isActive: editFormData.isActive,
        }),
      });
      setSuccessMsg('Branch updated successfully.');
      setIsEditModalOpen(false);
      setEditingBranch(null);
      fetchBranches();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to update branch');
    } finally {
      setModalLoading(false);
    }
  };

  const openEmployeesModal = async (branch: Branch) => {
    setViewingBranch(branch);
    setIsEmployeesModalOpen(true);
    setEmployeesLoading(true);
    setEmployeesError('');
    setBranchEmployees([]);

    try {
      const res = await apiRequest(`/employees?locationId=${branch.id}&limit=500`);
      setBranchEmployees(res.data.employees || []);
    } catch (err: any) {
      setEmployeesError(err.message || 'Failed to load branch employees');
    } finally {
      setEmployeesLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-full overflow-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <GitBranch className="w-3.5 h-3.5 text-navy" />
            <span>Multi-Location Branch Operations</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Branch Management</h1>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Branch</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg('')} className="text-emerald-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!isAddModalOpen && errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-navy/10">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search branches by name, code, or city..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier"
          />
        </div>
      </div>

      {/* Branches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full py-12 text-center text-navy/40 font-semibold">Loading branches...</div>
        ) : branches.length === 0 ? (
          <div className="col-span-full py-12 text-center text-navy/40 font-semibold">No branches found.</div>
        ) : (
          branches.map((b) => (
            <div key={b.id} className="bg-white rounded-2xl p-6 shadow-sm border border-navy/10 hover:shadow-md transition-shadow space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-glacier/15 text-navy flex items-center justify-center font-extrabold border border-glacier/30">
                    <Building2 className="w-5 h-5 text-glacier" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-navy">{b.name}</h3>
                    <p className="text-[11px] text-navy/50 font-medium">Code: {b.code}</p>
                  </div>
                </div>
                {b.isActive ? (
                  <span className="flex items-center gap-1 text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" /> Active
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[10px] font-extrabold text-red-700 bg-red-50 px-2 py-0.5 rounded-full border border-red-200">
                    <XCircle className="w-3 h-3" /> Inactive
                  </span>
                )}
              </div>

              <div className="space-y-2 text-xs text-navy/70 pt-2 border-t border-navy/10 font-medium">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-glacier shrink-0" />
                  <span>{b.city ? `${b.city}, ${b.country || ''}` : 'Location unspecific'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-glacier shrink-0" />
                  <span>{b.contactNumber || 'No contact number'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-glacier shrink-0" />
                  <span>{b.email || 'No email specified'}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-navy/10 flex items-center justify-between gap-2 text-xs">
                <span className="text-navy/60 min-w-0 truncate">Manager: <strong className="text-navy font-bold">{b.managerId?.fullName || 'Unassigned'}</strong></span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => openEmployeesModal(b)}
                    className="text-glacier font-extrabold hover:underline"
                    title="View employees of this branch"
                  >
                    {b.employeeCount || 0} Employees
                  </button>
                  <button
                    onClick={() => openEditModal(b)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-glacier/15 hover:bg-glacier text-navy rounded-lg text-[11px] font-bold transition-colors border border-glacier/30"
                    title="Edit Branch"
                  >
                    <Pencil className="w-3 h-3" /> Edit
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Branch Employees Modal */}
      {isEmployeesModalOpen && viewingBranch && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-2xl w-full p-5 sm:p-8 border border-navy/10 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-navy/10 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-glacier/15 flex items-center justify-center border border-glacier/30">
                  <Users className="w-5 h-5 text-glacier" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold text-navy">Branch Employees</h2>
                  <p className="text-[11px] text-navy/50 font-medium">{viewingBranch.name} · Code: {viewingBranch.code}</p>
                </div>
              </div>
              <button
                onClick={() => { setIsEmployeesModalOpen(false); setViewingBranch(null); }}
                className="text-navy/40 hover:text-navy p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {employeesError && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{employeesError}</span>
              </div>
            )}

            <div className="overflow-x-auto rounded-2xl border border-navy/10">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
                    <th className="py-3 px-4">Employee</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/10 text-xs font-medium">
                  {employeesLoading ? (
                    <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">Loading employees...</td></tr>
                  ) : branchEmployees.length === 0 ? (
                    <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">No employees assigned to this branch yet.</td></tr>
                  ) : (
                    branchEmployees.map((emp) => (
                      <tr key={emp.id} className="hover:bg-glacier/5 transition-colors">
                        <td className="py-3 px-4">
                          <p className="font-extrabold text-navy">{emp.fullName}</p>
                          <p className="text-[10px] text-navy/50 font-mono">
                            {emp.employeeId}{emp.user?.username ? ` · @${emp.user.username}` : ''}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-navy/80 font-semibold">{String(emp.category || '').replace(/_/g, ' ')}</td>
                        <td className="py-3 px-4 text-navy/80">{emp.phoneNumber || 'No phone'}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                            emp.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {emp.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Link
                            href={`/employees/${emp.id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-navy/5 text-navy hover:bg-navy hover:text-white rounded-lg text-[11px] font-bold transition-all"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-navy/10 mt-4">
              <Link href="/employees" className="text-xs font-extrabold text-glacier hover:underline">
                Manage all employees &rarr;
              </Link>
              <button
                type="button"
                onClick={() => { setIsEmployeesModalOpen(false); setViewingBranch(null); }}
                className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Branch Modal */}
      {isEditModalOpen && editingBranch && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-lg w-full p-5 sm:p-8 border border-navy/10 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-navy/10 mb-4 sm:mb-6">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-navy">Edit Branch</h2>
                <p className="text-[11px] text-navy/50 font-medium">Code: {editingBranch.code}</p>
              </div>
              <button
                onClick={() => { setModalError(''); setIsEditModalOpen(false); setEditingBranch(null); }}
                className="text-navy/40 hover:text-navy p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 sm:mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleEditBranch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Branch Name</label>
                  <input
                    type="text"
                    required
                    value={editFormData.name}
                    onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Branch Code</label>
                  <input
                    type="text"
                    required
                    value={editFormData.code}
                    onChange={(e) => setEditFormData({ ...editFormData, code: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Address</label>
                <input
                  type="text"
                  value={editFormData.address}
                  onChange={(e) => setEditFormData({ ...editFormData, address: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">City</label>
                  <input
                    type="text"
                    value={editFormData.city}
                    onChange={(e) => setEditFormData({ ...editFormData, city: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">State</label>
                  <input
                    type="text"
                    value={editFormData.state}
                    onChange={(e) => setEditFormData({ ...editFormData, state: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Postal Code</label>
                  <input
                    type="text"
                    value={editFormData.postalCode}
                    onChange={(e) => setEditFormData({ ...editFormData, postalCode: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Contact Number</label>
                  <input
                    type="text"
                    value={editFormData.contactNumber}
                    onChange={(e) => setEditFormData({ ...editFormData, contactNumber: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Email</label>
                  <input
                    type="email"
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Assigned Manager</label>
                  <select
                    value={editFormData.managerId}
                    onChange={(e) => setEditFormData({ ...editFormData, managerId: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  >
                    <option value="">Unassigned</option>
                    {managers.map((m) => (
                      <option key={m.id} value={m.id}>{m.fullName} ({m.email})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Status</label>
                  <select
                    value={editFormData.isActive ? 'true' : 'false'}
                    onChange={(e) => setEditFormData({ ...editFormData, isActive: e.target.value === 'true' })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button
                  type="button"
                  onClick={() => { setIsEditModalOpen(false); setEditingBranch(null); }}
                  className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60 disabled:opacity-50"
                >
                  {modalLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Branch Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-lg w-full p-5 sm:p-8 border border-navy/10 relative max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-navy/10 mb-4 sm:mb-6">
              <h2 className="text-base sm:text-lg font-extrabold text-navy">Create New Branch</h2>
              <button onClick={() => setIsAddModalOpen(false)} className="text-navy/40 hover:text-navy p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* ERROR DISPLAYED DIRECTLY INSIDE OPEN MODAL FRONT SCREEN */}
            {modalError && (
              <div className="mb-4 sm:mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateBranch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Branch Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => {
                      const newName = e.target.value;
                      setFormData((prev) => ({
                        ...prev,
                        name: newName,
                        code: createCodeTouched ? prev.code : generateDefaultCode(newName, 'BR'),
                      }));
                    }}
                    placeholder="Branch East"
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Branch Code (Auto-Generated)</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => {
                      setCreateCodeTouched(true);
                      setFormData({ ...formData, code: formatCodeInput(e.target.value) });
                    }}
                    placeholder="BR-EAST-01"
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="456 Commerce St"
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="New York"
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">State</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    placeholder="NY"
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Postal Code</label>
                  <input
                    type="text"
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    placeholder="10001"
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60"
                >
                  Create Branch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
