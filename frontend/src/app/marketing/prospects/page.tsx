'use client';

import React, { useState, useEffect } from 'react';
import { Compass, Plus, Search, CheckCircle2, UserPlus, X } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function MarketingProspectsPage() {
  const [prospects, setProspects] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    shopName: '',
    contactPerson: '',
    mobileNumber: '',
    address: '',
    locationId: '',
    employeeId: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pRes, lRes, eRes] = await Promise.all([
        apiRequest('/marketing/prospects'),
        apiRequest('/locations'),
        apiRequest('/employees?category=MARKETING_EMPLOYEE&limit=500'),
      ]);

      setProspects(pRes.data.prospects || []);
      setLocations(lRes.data.locations || []);
      setEmployees(eRes.data.employees || []);
      if (lRes.data.locations?.length > 0) setFormData(prev => ({ ...prev, locationId: lRes.data.locations[0].id }));
      if (eRes.data.employees?.length > 0) setFormData(prev => ({ ...prev, employeeId: eRes.data.employees[0].id }));
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch prospects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await apiRequest('/marketing/prospects', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setSuccessMsg('Prospect registered successfully.');
      setIsModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to register prospect');
    }
  };

  const handleConvert = async (id: string) => {
    try {
      await apiRequest(`/marketing/prospects/${id}/convert-to-customer`, { method: 'POST' });
      setSuccessMsg('Prospect successfully converted to customer account!');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to convert prospect');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <Compass className="w-3.5 h-3.5 text-navy" />
            <span>Field Sales & Shop Acquisition</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Marketing Prospects</h1>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
        >
          <Plus className="w-4 h-4" />
          <span>Register Prospect</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Prospect Code</th>
              <th className="py-4 px-6">Shop Name</th>
              <th className="py-4 px-6">Contact Person</th>
              <th className="py-4 px-6">Mobile Number</th>
              <th className="py-4 px-6">Marketing Employee</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={7} className="py-8 text-center text-navy/40 font-semibold">Loading prospects...</td></tr>
            ) : prospects.length === 0 ? (
              <tr><td colSpan={7} className="py-8 text-center text-navy/40 font-semibold">No marketing prospects registered.</td></tr>
            ) : (
              prospects.map((p) => (
                <tr key={p.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6 font-extrabold text-navy font-mono">{p.prospectCode}</td>
                  <td className="py-4 px-6 font-bold text-navy">{p.shopName}</td>
                  <td className="py-4 px-6 text-navy/80">{p.contactPerson || 'N/A'}</td>
                  <td className="py-4 px-6 font-mono text-navy/80">{p.mobileNumber}</td>
                  <td className="py-4 px-6 text-navy/80 font-bold">{p.employeeId?.fullName || 'Unassigned'}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                      p.status === 'CONVERTED' ? 'bg-emerald-100 text-emerald-800' : 'bg-glacier/20 text-navy'
                    }`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    {p.status !== 'CONVERTED' && (
                      <button
                        onClick={() => handleConvert(p.id)}
                        className="px-3 py-1.5 bg-lemon hover:bg-lemon-hover text-navy border border-lemon/60 rounded-lg font-extrabold inline-flex items-center gap-1 shadow-sm"
                      >
                        <UserPlus className="w-3 h-3" /> Convert to Customer
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-navy/10">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-navy">Register Marketing Prospect</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-navy/40 hover:text-navy"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Branch / Location</label>
                <select
                  required
                  value={formData.locationId}
                  onChange={(e) => setFormData({ ...formData, locationId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type.replace('_', ' ')})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Marketing Employee</label>
                <select
                  value={formData.employeeId}
                  onChange={(e) => setFormData({ ...formData, employeeId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  <option value="">Unassigned</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>{emp.fullName} ({emp.employeeId})</option>
                  ))}
                </select>
                {employees.length === 0 && (
                  <p className="text-[10px] font-bold text-amber-700 mt-1">No Marketing Employees found. Add one in Employees first.</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Shop / Business Name</label>
                <input
                  type="text"
                  required
                  value={formData.shopName}
                  onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                  placeholder="Shreeji General Store"
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Contact Person</label>
                  <input
                    type="text"
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Mobile Number</label>
                  <input
                    type="text"
                    required
                    value={formData.mobileNumber}
                    onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                    placeholder="9876543210"
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Save Prospect</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

