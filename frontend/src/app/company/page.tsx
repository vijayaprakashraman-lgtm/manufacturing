'use client';

import React, { useState, useEffect } from 'react';
import { Building, Globe, Mail, Phone, MapPin, FileText, CheckCircle2, Save } from 'lucide-react';
import { apiRequest } from '@/services/api';

interface Company {
  id: string;
  name: string;
  code: string;
  logoUrl?: string;
  registeredAddress?: string;
  contactNumber?: string;
  email?: string;
  website?: string;
  taxRegistrationNo?: string;
  status: string;
}

export default function CompanyProfilePage() {
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    registeredAddress: '',
    contactNumber: '',
    email: '',
    website: '',
    taxRegistrationNo: '',
  });

  const fetchCompany = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/companies');
      setCompany(res.data);
      setFormData({
        name: res.data.name || '',
        code: res.data.code || '',
        registeredAddress: res.data.registeredAddress || '',
        contactNumber: res.data.contactNumber || '',
        email: res.data.email || '',
        website: res.data.website || '',
        taxRegistrationNo: res.data.taxRegistrationNo || '',
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch company profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompany();
  }, []);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await apiRequest('/companies', {
        method: 'PUT',
        body: JSON.stringify(formData),
      });
      setCompany(res.data);
      setIsEditing(false);
      setSuccessMsg('Company profile updated successfully.');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update company profile');
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-navy/60 font-medium">Loading company profile...</div>;
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-navy via-navy to-navy-light rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-white/10">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-lemon text-navy flex items-center justify-center font-extrabold text-2xl shadow-2xl shrink-0 border border-navy/20">
            {company?.name ? company.name.substring(0, 2).toUpperCase() : 'AC'}
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-lemon text-navy text-xs font-extrabold mb-2 border border-lemon/60 shadow-sm">
              <Building className="w-3.5 h-3.5 text-navy" />
              <span>Corporate Entity</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">{company?.name}</h1>
            <p className="text-white/80 text-xs mt-1 font-medium">Company Code: <strong className="text-white">{company?.code}</strong> | Status: <span className="text-emerald-400 font-bold">{company?.status}</span></p>
          </div>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="px-6 py-3 bg-lemon text-navy font-extrabold text-xs rounded-xl shadow-lg hover:bg-lemon-hover transition-all w-fit border border-lemon/60"
          >
            Edit Profile
          </button>
        )}
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Profile Details / Form */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-navy/10">
        {!isEditing ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Company Name</h3>
                <p className="text-sm font-semibold text-navy/90">{company?.name}</p>
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Company Code</h3>
                <p className="text-sm font-semibold text-navy/90">{company?.code}</p>
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Registered Address</h3>
                <div className="flex items-start gap-2 text-sm text-navy/80 mt-1 font-medium">
                  <MapPin className="w-4 h-4 text-glacier shrink-0 mt-0.5" />
                  <span>{company?.registeredAddress || 'Not specified'}</span>
                </div>
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Tax Registration No</h3>
                <div className="flex items-center gap-2 text-sm text-navy/80 mt-1 font-medium">
                  <FileText className="w-4 h-4 text-glacier shrink-0" />
                  <span>{company?.taxRegistrationNo || 'Not specified'}</span>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Contact Number</h3>
                <div className="flex items-center gap-2 text-sm text-navy/80 mt-1 font-medium">
                  <Phone className="w-4 h-4 text-glacier shrink-0" />
                  <span>{company?.contactNumber || 'Not specified'}</span>
                </div>
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Corporate Email</h3>
                <div className="flex items-center gap-2 text-sm text-navy/80 mt-1 font-medium">
                  <Mail className="w-4 h-4 text-glacier shrink-0" />
                  <span>{company?.email || 'Not specified'}</span>
                </div>
              </div>
              <div>
                <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Official Website</h3>
                <div className="flex items-center gap-2 text-sm text-glacier font-bold mt-1">
                  <Globe className="w-4 h-4 shrink-0" />
                  <a href={company?.website || '#'} target="_blank" rel="noreferrer" className="hover:underline">{company?.website || 'Not specified'}</a>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUpdate} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Company Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier text-navy font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Company Code</label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier text-navy font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Registered Address</label>
              <textarea
                rows={2}
                value={formData.registeredAddress}
                onChange={(e) => setFormData({ ...formData, registeredAddress: e.target.value })}
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier text-navy font-semibold"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Contact Number</label>
                <input
                  type="text"
                  value={formData.contactNumber}
                  onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
                  className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier text-navy font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier text-navy font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Website</label>
                <input
                  type="text"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier text-navy font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Tax Registration Number</label>
              <input
                type="text"
                value={formData.taxRegistrationNo}
                onChange={(e) => setFormData({ ...formData, taxRegistrationNo: e.target.value })}
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier text-navy font-semibold"
              />
            </div>

            <div className="flex items-center justify-end gap-4 pt-6 border-t border-navy/10">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-6 py-3 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl transition-colors border border-navy/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 border border-lemon/60"
              >
                <Save className="w-4 h-4" />
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

