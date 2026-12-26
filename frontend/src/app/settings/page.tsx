'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Building } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function SettingsPage() {
  const [company, setCompany] = useState<any>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    registeredAddress: '',
    contactNumber: '',
    email: '',
    taxRegistrationNo: '',
  });

  const fetchData = async () => {
    try {
      const cRes = await apiRequest('/settings/company');

      setCompany(cRes.data.company || null);
      if (cRes.data.company) {
        setFormData({
          name: cRes.data.company.name || '',
          registeredAddress: cRes.data.company.registeredAddress || '',
          contactNumber: cRes.data.company.contactNumber || '',
          email: cRes.data.company.email || '',
          taxRegistrationNo: cRes.data.company.taxRegistrationNo || '',
        });
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch company settings');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await apiRequest('/settings/company', {
        method: 'PUT',
        body: JSON.stringify(formData),
      });
      setSuccessMsg('Company settings updated successfully.');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update company settings');
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <Settings className="w-3.5 h-3.5 text-navy" />
            <span>System Configuration & Security</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">System Settings</h1>
        </div>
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

      {/* Company Settings Form */}
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-navy/10 space-y-6">
        <div className="flex items-center gap-3 pb-4 border-b border-navy/10">
          <Building className="w-5 h-5 text-glacier" />
          <h2 className="text-lg font-extrabold text-navy">Company Profile Settings</h2>
        </div>

        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Company Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">GSTIN / Tax Reg No</label>
              <input
                type="text"
                value={formData.taxRegistrationNo}
                onChange={(e) => setFormData({ ...formData, taxRegistrationNo: e.target.value })}
                className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-mono font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Contact Number</label>
              <input
                type="text"
                value={formData.contactNumber}
                onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Registered Address</label>
            <textarea
              rows={2}
              value={formData.registeredAddress}
              onChange={(e) => setFormData({ ...formData, registeredAddress: e.target.value })}
              className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
            />
          </div>

          <div className="flex justify-end pt-4 border-t border-navy/10">
            <button type="submit" className="px-6 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Save Settings</button>
          </div>
        </form>
      </div>

    </div>
  );
}

