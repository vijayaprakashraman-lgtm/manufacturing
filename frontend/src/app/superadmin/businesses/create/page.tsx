'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Building2,
  Mail,
  Phone,
  User,
  MapPin,
  GitBranch,
  Shield,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  PlusCircle,
  Lock
} from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { apiRequest } from '@/services/api';
import { generateDefaultCode, formatCodeInput } from '@/utils/codeGenerator';

export default function CreateBusinessPage() {
  return (
    <React.Suspense fallback={<div className="p-8 text-center text-xs text-navy/40 font-medium">Loading form...</div>}>
      <CreateBusinessForm />
    </React.Suspense>
  );
}

function CreateBusinessForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialName = searchParams.get('name') || '';
  const initialCode = searchParams.get('code') || generateDefaultCode(initialName);
  const [codeTouched, setCodeTouched] = useState(Boolean(searchParams.get('code')));

  const [formData, setFormData] = useState({
    name: initialName,
    code: initialCode,
    email: searchParams.get('email') || '',
    mobileNumber: searchParams.get('contactNumber') || '',
    contactPerson: searchParams.get('contactPerson') || '',
    registeredAddress: searchParams.get('registeredAddress') || '',
    branchLimit: 1,
    status: 'ACTIVE',
    ownerEmail: searchParams.get('email') || '',
    ownerFullName: searchParams.get('contactPerson') || '',
    ownerPassword: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await apiRequest('/super-admin/businesses', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      setSuccess(true);
      // Let the admin send credentials via WhatsApp or click to continue
    } catch (err: any) {
      setError(err.message || 'Failed to create business account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button & Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <Link
          href="/superadmin/businesses"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-navy/10 text-navy font-extrabold text-xs hover:bg-workspace transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Businesses</span>
        </Link>

        <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-lemon text-navy border border-lemon/60 self-start sm:self-auto">
          Super Admin Provisioning
        </span>
      </div>

      <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 border border-navy/10 shadow-sm space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-navy tracking-tight">Create Business Account</h1>
          <p className="text-xs text-navy/60 font-medium mt-1">
            Fill in the business information and assign permitted branch counts. Only Super Admin can register business accounts.
          </p>
        </div>

        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 space-y-4 shadow-sm">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-6 h-6 shrink-0 text-emerald-600" />
              <div>
                <h4 className="font-extrabold text-sm text-emerald-900">Business Account Provisioned Successfully!</h4>
                <p className="text-xs text-emerald-700 mt-0.5">The tenant account for <strong className="text-emerald-900">{formData.name}</strong> is live and ready for use.</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {formData.mobileNumber && (
                <a
                  href={`https://wa.me/91${formData.mobileNumber}?text=${encodeURIComponent(
                    `Hello ${formData.contactPerson || 'Customer'},\n\nYour Villzone ERP business account for *${formData.name}* has been provisioned successfully!\n\nBusiness Code: ${formData.code}\nLogin URL: http://localhost:3000/login\nOwner Email: ${formData.ownerEmail || formData.email}\nInitial Password: ${formData.ownerPassword || '(Set by Admin)'}\n\nThank you for choosing Villzone ERP!`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebd5a] text-white font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <Phone className="w-4 h-4" />
                  <span>Send Credentials via WhatsApp</span>
                </a>
              )}
              <button
                onClick={() => router.push('/superadmin/businesses')}
                className="px-5 py-2.5 rounded-xl bg-white border border-emerald-300 text-emerald-900 font-extrabold text-xs hover:bg-emerald-100 transition-colors"
              >
                Go to Business List &rarr;
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section 1: Business Identity */}
          <div className="space-y-4">
            <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider border-b border-navy/10 pb-2">
              1. Business Profile & Identity
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  Business Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => {
                    const newName = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      name: newName,
                      code: codeTouched ? prev.code : generateDefaultCode(newName),
                    }));
                  }}
                  placeholder="e.g. ABC Manufacturing Pvt Ltd"
                  className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  Business Code (Auto-Generated / Customizable) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) => {
                    setCodeTouched(true);
                    setFormData({ ...formData, code: formatCodeInput(e.target.value) });
                  }}
                  placeholder="e.g. ABC-MFG"
                  className="w-full px-3.5 sm:px-4 py-2.5 sm:py-3 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-bold font-mono text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  Business Email <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="contact@abc.com"
                    className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  Mobile Number (10 Digits) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={formData.mobileNumber}
                    onChange={(e) => setFormData({ ...formData, mobileNumber: e.target.value })}
                    placeholder="9876543210"
                    maxLength={10}
                    className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <p className="text-[10px] text-navy/50 font-medium mt-1">Indian 10-digit mobile starting with 6-9</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  Contact Person Name <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    placeholder="e.g. Rajesh Kumar"
                    className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  Registered Address
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-navy/40 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={formData.registeredAddress}
                    onChange={(e) => setFormData({ ...formData, registeredAddress: e.target.value })}
                    placeholder="Headquarters address"
                    className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Branch Quota & Account Status */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider border-b border-navy/10 pb-2">
              2. Branch Quota & Account Status
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  Permitted Branch Limit <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <GitBranch className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="number"
                    min={1}
                    required
                    value={formData.branchLimit}
                    onChange={(e) => setFormData({ ...formData, branchLimit: parseInt(e.target.value, 10) || 1 })}
                    className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <p className="text-[10px] text-navy/50 font-medium mt-1">Maximum number of branches this business can create.</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">
                  Account Status <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Shield className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  >
                    <option value="ACTIVE">ACTIVE (Full System Access)</option>
                    <option value="INACTIVE">INACTIVE (Access Blocked)</option>
                    <option value="DEACTIVATED">DEACTIVATED (Access Blocked, Data Preserved)</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Initial Owner Admin User Account Setup (Optional) */}
          <div className="space-y-4 pt-2">
            <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider border-b border-navy/10 pb-2">
              3. Initial Business Owner Account (Optional)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">Owner Full Name</label>
                <input
                  type="text"
                  value={formData.ownerFullName}
                  onChange={(e) => setFormData({ ...formData, ownerFullName: e.target.value })}
                  placeholder="e.g. Ramesh Patel"
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-semibold text-navy"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">Owner Email Login</label>
                <input
                  type="email"
                  value={formData.ownerEmail}
                  onChange={(e) => setFormData({ ...formData, ownerEmail: e.target.value })}
                  placeholder="owner@abc.com"
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-semibold text-navy"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-navy mb-1.5">Owner Initial Password</label>
                <input
                  type="password"
                  value={formData.ownerPassword}
                  onChange={(e) => setFormData({ ...formData, ownerPassword: e.target.value })}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs sm:text-sm font-semibold text-navy"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-4 border-t border-navy/10">
            <Link
              href="/superadmin/businesses"
              className="px-5 py-3 rounded-xl bg-workspace text-navy font-extrabold text-xs hover:bg-navy/5 transition-colors text-center"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs shadow-lg transition-all border border-lemon/60 flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <PlusCircle className="w-4 h-4 shrink-0" />
                  <span>Provision Business Account</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
