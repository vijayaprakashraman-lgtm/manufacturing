'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  PlusCircle,
  Search,
  SlidersHorizontal,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Eye,
  Edit,
  Sliders,
  Shield,
  X,
  Check,
  AlertCircle
} from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function SuperAdminBusinessesPage() {
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals state
  const [selectedBusiness, setSelectedBusiness] = useState<any>(null);
  const [branchLimitModalOpen, setBranchLimitModalOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);

  // Form states
  const [newBranchLimit, setNewBranchLimit] = useState<number>(1);
  const [newStatus, setNewStatus] = useState<string>('ACTIVE');
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    mobileNumber: '',
    contactPerson: '',
    registeredAddress: '',
  });

  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const fetchBusinesses = async () => {
    try {
      setLoading(true);
      let url = '/super-admin/businesses?limit=50';
      if (search) url += `&search=${encodeURIComponent(search)}`;
      if (statusFilter) url += `&status=${encodeURIComponent(statusFilter)}`;

      const res = await apiRequest(url);
      setBusinesses(res.data.businesses || []);
    } catch (err) {
      console.error('Failed to fetch businesses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBusinesses();
  }, [search, statusFilter]);

  const openBranchLimitModal = (b: any) => {
    setSelectedBusiness(b);
    setNewBranchLimit(b.branchLimit || 1);
    setModalError('');
    setBranchLimitModalOpen(true);
  };

  const handleUpdateBranchLimit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setModalLoading(true);

    try {
      await apiRequest(`/super-admin/businesses/${selectedBusiness.id}/branch-limit`, {
        method: 'PATCH',
        body: JSON.stringify({ branchLimit: newBranchLimit }),
      });

      setSuccessMessage(`Branch limit for ${selectedBusiness.name} updated to ${newBranchLimit}`);
      setBranchLimitModalOpen(false);
      fetchBusinesses();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to update branch limit.');
    } finally {
      setModalLoading(false);
    }
  };

  const openStatusModal = (b: any) => {
    setSelectedBusiness(b);
    setNewStatus(b.status || 'ACTIVE');
    setModalError('');
    setStatusModalOpen(true);
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setModalLoading(true);

    try {
      await apiRequest(`/super-admin/businesses/${selectedBusiness.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });

      setSuccessMessage(`Status for ${selectedBusiness.name} updated to ${newStatus}`);
      setStatusModalOpen(false);
      fetchBusinesses();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to update status.');
    } finally {
      setModalLoading(false);
    }
  };

  const openEditModal = (b: any) => {
    setSelectedBusiness(b);
    setEditFormData({
      name: b.name || '',
      email: b.email || '',
      mobileNumber: b.contactNumber || '',
      contactPerson: b.contactPerson || '',
      registeredAddress: b.registeredAddress || '',
    });
    setModalError('');
    setEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setModalLoading(true);

    try {
      await apiRequest(`/super-admin/businesses/${selectedBusiness.id}`, {
        method: 'PUT',
        body: JSON.stringify(editFormData),
      });

      setSuccessMessage(`Business ${editFormData.name} updated successfully.`);
      setEditModalOpen(false);
      fetchBusinesses();
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to update business details.');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-full overflow-hidden">
      {/* Page Title & Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-navy/10 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-navy tracking-tight">Business Accounts Management</h1>
          <p className="text-xs text-navy/60 font-medium mt-1">
            Super Admin control over all tenant business accounts, branch quotas, and account status lifecycle.
          </p>
        </div>
        <Link
          href="/superadmin/businesses/create"
          className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-lemon hover:bg-lemon-hover text-navy font-extrabold shadow-md transition-all text-xs border border-lemon/60 shrink-0 w-full sm:w-auto"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create New Business</span>
        </Link>
      </div>

      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMessage}</span>
          </div>
          <button onClick={() => setSuccessMessage('')} className="text-emerald-800 hover:text-emerald-950">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-navy/10 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search business name, code, email..."
            className="w-full pl-10 pr-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs text-navy placeholder:text-navy/40 focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier transition-all font-semibold"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
          <div className="flex items-center gap-2 text-xs font-bold text-navy/60">
            <SlidersHorizontal className="w-4 h-4 text-navy/40" />
            <span>Filter:</span>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-workspace border border-navy/15 rounded-xl text-xs text-navy font-semibold focus:outline-none focus:ring-2 focus:ring-glacier/30 w-full sm:w-auto"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="DEACTIVATED">DEACTIVATED</option>
          </select>
        </div>
      </div>

      {/* Businesses Table */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm border border-navy/10">
        {loading ? (
          <div className="p-12 text-center text-xs text-navy/40 font-semibold">Loading business accounts...</div>
        ) : businesses.length === 0 ? (
          <div className="p-12 text-center text-xs text-navy/40 font-semibold">
            No business accounts match your filter.
          </div>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="inline-block min-w-full align-middle px-4 sm:px-0">
              <table className="w-full text-left text-xs min-w-[850px]">
                <thead>
                  <tr className="border-b border-navy/10 text-navy/60 font-extrabold uppercase tracking-wider bg-workspace">
                    <th className="p-3.5 sm:p-4 rounded-l-xl whitespace-nowrap">Business Name & Code</th>
                    <th className="p-3.5 sm:p-4 whitespace-nowrap">Contact Person</th>
                    <th className="p-3.5 sm:p-4 whitespace-nowrap">Email & Mobile</th>
                    <th className="p-3.5 sm:p-4 whitespace-nowrap">Branch Limit</th>
                    <th className="p-3.5 sm:p-4 whitespace-nowrap">Branch Usage</th>
                    <th className="p-3.5 sm:p-4 whitespace-nowrap">Account Status</th>
                    <th className="p-3.5 sm:p-4 text-right rounded-r-xl whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/5 font-semibold text-navy">
                  {businesses.map((b) => (
                    <tr key={b.id} className="hover:bg-workspace/60 transition-colors">
                      <td className="p-3.5 sm:p-4">
                        <div className="font-extrabold text-navy text-xs sm:text-sm">{b.name}</div>
                        <span className="inline-block px-2 py-0.5 rounded text-[10px] font-mono bg-navy/5 text-navy border border-navy/10 mt-0.5 whitespace-nowrap">
                          {b.code}
                        </span>
                      </td>
                      <td className="p-3.5 sm:p-4 whitespace-nowrap">{b.contactPerson || 'N/A'}</td>
                      <td className="p-3.5 sm:p-4 whitespace-nowrap">
                        <div className="font-semibold">{b.email}</div>
                        <div className="text-[10px] sm:text-[11px] text-navy/50">{b.contactNumber || 'N/A'}</div>
                      </td>
                      <td className="p-3.5 sm:p-4 font-extrabold text-xs sm:text-sm text-navy whitespace-nowrap">
                        {b.branchLimit} Branches
                      </td>
                      <td className="p-3.5 sm:p-4 whitespace-nowrap">
                        <span className="inline-flex items-center justify-center whitespace-nowrap px-3 py-1 rounded-full text-xs font-extrabold bg-blue-50 text-blue-800 border border-blue-200">
                          {b.currentBranchCount} Used / {b.availableBranchSlots} Open
                        </span>
                      </td>
                      <td className="p-3.5 sm:p-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center justify-center whitespace-nowrap px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider ${
                            b.status === 'ACTIVE'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              : b.status === 'INACTIVE'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-red-100 text-red-800 border border-red-200'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="p-3.5 sm:p-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-1.5 whitespace-nowrap">
                          <Link
                            href={`/superadmin/businesses/${b.id}`}
                            title="View Details"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-navy/5 hover:bg-navy text-navy hover:text-white font-bold transition-all text-xs shrink-0"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </Link>

                          <button
                            onClick={() => openEditModal(b)}
                            title="Edit Business Info"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-glacier/15 hover:bg-glacier text-navy hover:text-navy font-bold transition-all text-xs shrink-0"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          <button
                            onClick={() => openBranchLimitModal(b)}
                            title="Adjust Branch Limit"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-lemon/30 hover:bg-lemon text-navy font-extrabold transition-all text-xs border border-lemon/60 shrink-0"
                          >
                            <Sliders className="w-3.5 h-3.5" />
                            <span>Limit</span>
                          </button>

                          <button
                            onClick={() => openStatusModal(b)}
                            title="Change Account Status"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold transition-all text-xs border border-purple-200 shrink-0"
                          >
                            <Shield className="w-3.5 h-3.5" />
                            <span>Status</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Adjust Branch Limit Modal */}
      {branchLimitModalOpen && selectedBusiness && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-navy/80 backdrop-blur-sm">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-navy/10 w-full max-w-md p-5 sm:p-6 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-navy/10 mb-4">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-navy">Adjust Branch Limit</h3>
                <p className="text-xs text-navy/60 font-medium">{selectedBusiness.name} ({selectedBusiness.code})</p>
              </div>
              <button
                onClick={() => setBranchLimitModalOpen(false)}
                className="p-1.5 rounded-lg text-navy/40 hover:text-navy hover:bg-navy/5 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleUpdateBranchLimit} className="space-y-4">
              <div className="p-3 bg-workspace rounded-xl border border-navy/10 text-xs space-y-1">
                <p className="text-navy/70">Current Branches Created: <strong className="text-navy font-extrabold">{selectedBusiness.currentBranchCount}</strong></p>
                <p className="text-navy/70">Current Branch Limit: <strong className="text-navy font-extrabold">{selectedBusiness.branchLimit}</strong></p>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">
                  New Permitted Branch Count
                </label>
                <input
                  type="number"
                  min={selectedBusiness.currentBranchCount || 1}
                  value={newBranchLimit}
                  onChange={(e) => setNewBranchLimit(parseInt(e.target.value, 10) || 1)}
                  className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-sm font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  required
                />
                <p className="text-[11px] text-navy/50 font-medium mt-1">
                  Note: Limit cannot be reduced below current branch total ({selectedBusiness.currentBranchCount}).
                </p>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setBranchLimitModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-workspace text-navy font-extrabold text-xs hover:bg-navy/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2.5 rounded-xl bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs shadow-md border border-lemon/60 disabled:opacity-50"
                >
                  {modalLoading ? 'Updating...' : 'Save New Limit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Update Status Modal */}
      {statusModalOpen && selectedBusiness && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-navy/80 backdrop-blur-sm">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-navy/10 w-full max-w-md p-5 sm:p-6 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-navy/10 mb-4">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-navy">Change Business Account Status</h3>
                <p className="text-xs text-navy/60 font-medium">{selectedBusiness.name} ({selectedBusiness.code})</p>
              </div>
              <button onClick={() => setStatusModalOpen(false)} className="p-1.5 rounded-lg text-navy/40 hover:text-navy hover:bg-navy/5 shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">
                  Account Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  <option value="ACTIVE">ACTIVE (Full Access Allowed)</option>
                  <option value="INACTIVE">INACTIVE (Access Blocked)</option>
                  <option value="DEACTIVATED">DEACTIVATED (Access Blocked, Data Preserved)</option>
                </select>
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 font-medium leading-relaxed">
                <strong>Backend Security Note:</strong> Inactive or Deactivated business accounts will be blocked at the middleware layer from logging in or invoking APIs. Existing business records remain preserved.
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStatusModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-workspace text-navy font-extrabold text-xs hover:bg-navy/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2.5 rounded-xl bg-navy text-white font-extrabold text-xs shadow-md hover:bg-navy-light disabled:opacity-50"
                >
                  {modalLoading ? 'Saving...' : 'Apply Status Change'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Details Modal */}
      {editModalOpen && selectedBusiness && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-navy/80 backdrop-blur-sm">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-navy/10 w-full max-w-lg p-5 sm:p-6 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-navy/10 mb-4">
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-navy">Edit Business Profile</h3>
                <p className="text-xs text-navy/60 font-medium">{selectedBusiness.name} ({selectedBusiness.code})</p>
              </div>
              <button onClick={() => setEditModalOpen(false)} className="p-1.5 rounded-lg text-navy/40 hover:text-navy hover:bg-navy/5 shrink-0">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs font-bold text-navy">
              <div>
                <label className="block text-navy/70 mb-1">Business Name</label>
                <input
                  type="text"
                  required
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-navy/70 mb-1">Business Email</label>
                  <input
                    type="email"
                    required
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy"
                  />
                </div>
                <div>
                  <label className="block text-navy/70 mb-1">Mobile Number</label>
                  <input
                    type="text"
                    required
                    value={editFormData.mobileNumber}
                    onChange={(e) => setEditFormData({ ...editFormData, mobileNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy"
                  />
                </div>
              </div>

              <div>
                <label className="block text-navy/70 mb-1">Contact Person</label>
                <input
                  type="text"
                  required
                  value={editFormData.contactPerson}
                  onChange={(e) => setEditFormData({ ...editFormData, contactPerson: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy"
                />
              </div>

              <div>
                <label className="block text-navy/70 mb-1">Registered Address</label>
                <textarea
                  rows={2}
                  value={editFormData.registeredAddress}
                  onChange={(e) => setEditFormData({ ...editFormData, registeredAddress: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold text-navy"
                ></textarea>
              </div>

              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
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
    </div>
  );
}
