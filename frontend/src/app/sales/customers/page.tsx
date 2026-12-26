'use client';

import React, { useState, useEffect } from 'react';
import { UserCheck, Plus, Search, CheckCircle2, X, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { validateMobile, validateGSTIN } from '@/utils/validation';

const CUSTOMER_TYPES = [
  { value: 'RETAIL_SHOP', label: 'Retail Shop' },
  { value: 'WHOLESALE_CUSTOMER', label: 'Wholesale Customer' },
  { value: 'DISTRIBUTOR', label: 'Distributor' },
  { value: 'DEALER', label: 'Dealer' },
  { value: 'BUSINESS_ORGANIZATION', label: 'Business Organization' },
  { value: 'INDIVIDUAL', label: 'Individual' },
  { value: 'OTHER', label: 'Other' },
];

const GSTIN_CUSTOMER_TYPES = ['WHOLESALE_CUSTOMER', 'DISTRIBUTOR', 'DEALER', 'BUSINESS_ORGANIZATION', 'OTHER'];

const PAYMENT_TERMS = [
  { value: 'ADVANCE', label: 'Advance Payment' },
  { value: 'NET_15', label: 'Net 15 Days' },
  { value: 'NET_30', label: 'Net 30 Days' },
  { value: 'NET_45', label: 'Net 45 Days' },
  { value: 'NET_60', label: 'Net 60 Days' },
];

export default function CustomersPage() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    customerType: 'RETAIL_SHOP',
    customerName: '',
    contactPerson: '',
    mobileNumber: '',
    email: '',
    billingAddress: '',
    city: '',
    state: '',
    creditLimit: '0',
    paymentTerms: 'NET_30',
    taxNumber: '',
    otherTypeLabel: '',
  });

  const isIndividual = formData.customerType === 'INDIVIDUAL';
  const isBusiness = !isIndividual;
  const isOtherType = formData.customerType === 'OTHER';
  const showGstin = GSTIN_CUSTOMER_TYPES.includes(formData.customerType);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/sales/customers');
      setCustomers(res.data.customers || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch customers');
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

    const mobileVal = validateMobile(formData.mobileNumber);
    if (!mobileVal.isValid) {
      setErrorMsg(mobileVal.message || 'Invalid mobile number');
      return;
    }

    if (showGstin && formData.taxNumber) {
      const gstinVal = validateGSTIN(formData.taxNumber);
      if (!gstinVal.isValid) {
        setErrorMsg(gstinVal.message || 'Invalid GSTIN');
        return;
      }
    }

    try {
      await apiRequest('/sales/customers', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          // Fields that don't apply to the selected customer type are cleared.
          contactPerson: isBusiness ? formData.contactPerson : '',
          taxNumber: showGstin ? formData.taxNumber : '',
          paymentTerms: isBusiness ? formData.paymentTerms : 'NET_30',
          otherTypeLabel: isOtherType ? formData.otherTypeLabel : '',
        }),
      });
      setSuccessMsg('Customer created successfully.');
      setIsModalOpen(false);
      setFormData({
        customerType: 'RETAIL_SHOP',
        customerName: '',
        contactPerson: '',
        mobileNumber: '',
        email: '',
        billingAddress: '',
        city: '',
        state: '',
        creditLimit: '0',
        paymentTerms: 'NET_30',
        taxNumber: '',
        otherTypeLabel: '',
      });
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create customer');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <UserCheck className="w-3.5 h-3.5 text-navy" />
            <span>Customer Accounts & Profiles</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Customer Management</h1>
        </div>
        <button
          onClick={() => {
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
        >
          <Plus className="w-4 h-4" />
          <span>New Customer</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {!isModalOpen && errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Customer Code</th>
              <th className="py-4 px-6">Customer Name</th>
              <th className="py-4 px-6">Type</th>
              <th className="py-4 px-6">Mobile Number</th>
              <th className="py-4 px-6 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">Loading customers...</td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">No customers found.</td></tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6 font-extrabold text-navy font-mono">{c.customerCode}</td>
                  <td className="py-4 px-6 font-bold text-navy">{c.customerName}</td>
                  <td className="py-4 px-6 text-navy/80">
                    {c.customerType === 'OTHER'
                      ? (c.otherTypeLabel || 'Other')
                      : (c.customerType || 'RETAIL_SHOP').replace(/_/g, ' ')}
                  </td>
                  <td className="py-4 px-6 font-mono text-navy/80">{c.mobileNumber}</td>
                  <td className="py-4 px-6 text-right">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">{c.status}</span>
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
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-navy/10 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-navy">Create Customer Account</h2>
              <button onClick={() => { setErrorMsg(''); setIsModalOpen(false); }} className="text-navy/40 hover:text-navy"><X className="w-5 h-5" /></button>
            </div>

            {errorMsg && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Customer Type</label>
                <select
                  value={formData.customerType}
                  onChange={(e) => setFormData({ ...formData, customerType: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  {CUSTOMER_TYPES.map((type) => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              {isOtherType && (
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Specify Customer Type</label>
                  <input
                    type="text"
                    value={formData.otherTypeLabel}
                    onChange={(e) => setFormData({ ...formData, otherTypeLabel: e.target.value })}
                    placeholder="e.g. Government Buyer, Online Marketplace..."
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">
                  {isIndividual ? 'Full Name' : 'Customer / Business Name'}
                </label>
                <input
                  type="text"
                  required
                  value={formData.customerName}
                  onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                  placeholder={isIndividual ? 'John Doe' : 'Apex Superstore'}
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

              {isBusiness && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Contact Person</label>
                    <input
                      type="text"
                      value={formData.contactPerson}
                      onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                      placeholder="Purchasing Manager"
                      className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Payment Terms</label>
                    <select
                      value={formData.paymentTerms}
                      onChange={(e) => setFormData({ ...formData, paymentTerms: e.target.value })}
                      className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                    >
                      {PAYMENT_TERMS.map((term) => (
                        <option key={term.value} value={term.value}>{term.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {showGstin && (
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">GSTIN / Tax Number</label>
                  <input
                    type="text"
                    value={formData.taxNumber}
                    onChange={(e) => setFormData({ ...formData, taxNumber: e.target.value.toUpperCase() })}
                    placeholder="27AAAAA0000A1Z5"
                    maxLength={15}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-mono font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="accounts@apex.com"
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Billing Address</label>
                <input
                  type="text"
                  value={formData.billingAddress}
                  onChange={(e) => setFormData({ ...formData, billingAddress: e.target.value })}
                  placeholder="Street, area, landmark"
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">City</label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">State</label>
                  <input
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Save Customer</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

