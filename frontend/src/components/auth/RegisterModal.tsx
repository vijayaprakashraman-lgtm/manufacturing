'use client';

import React, { useState } from 'react';
import { Factory, ArrowRight, Building2, UserCircle, Mail, Phone, Users, FileText, MapPin, X } from 'lucide-react';
import { apiRequest } from '@/services/api';

interface RegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchToLogin: () => void;
}

export function RegisterModal({ isOpen, onClose, onSwitchToLogin }: RegisterModalProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    registeredAddress: '',
    expectedUsers: 1,
    remarks: ''
  });

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;

    // Strict Indian Phone Number formatting (10 digits starting with 6-9)
    if (name === 'phone') {
      const digitsOnly = value.replace(/[^0-9]/g, '');
      if (digitsOnly.length > 10) return;
      if (digitsOnly.length > 0 && !/^[6-9]/.test(digitsOnly)) return;
      setFormData({ ...formData, [name]: digitsOnly });
      return;
    }

    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (formData.phone.length !== 10) {
      setError('Please enter a valid 10-digit mobile number.');
      setLoading(false);
      return;
    }

    try {
      await apiRequest('/registrations', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setSuccess(true);
    } catch (err: any) {
      setError(err.message || 'Failed to submit registration request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-navy/80 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="absolute inset-0 cursor-pointer min-h-full" onClick={onClose}></div>

      {success ? (
        <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-xl border border-navy/10 text-center relative z-10 animate-in zoom-in-95 duration-200 my-auto">
          <button onClick={onClose} className="absolute top-6 right-6 w-8 h-8 rounded-full bg-workspace flex items-center justify-center text-navy/40 hover:text-navy hover:bg-navy/5 transition-colors">
            <X className="w-4 h-4" />
          </button>

          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border border-emerald-200">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          </div>
          <h2 className="text-2xl font-black text-navy mb-4">Request Under Process</h2>
          <p className="text-navy/60 font-medium mb-8 leading-relaxed">
            Your application is currently under review by our team. We will get back to you shortly once the initial verification is complete.
          </p>

          <div className="space-y-4">
            <a
              href="https://wa.me/918807585172?text=Hello%20Villzone%20ERP%20Team,%20I%20have%20submitted%20a%20registration%20application%20and%20wanted%20to%20follow%20up."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center px-6 py-3.5 bg-[#25D366] hover:bg-[#1ebd5a] text-white rounded-xl font-bold text-sm transition-all w-full shadow-lg shadow-[#25D366]/20 gap-2"
            >
              <Phone className="w-4 h-4" />
              Follow up on WhatsApp
            </a>

            <button onClick={onClose} className="inline-flex items-center justify-center px-6 py-3 bg-white border border-navy/10 hover:border-glacier hover:bg-glacier/5 text-navy rounded-xl font-bold text-sm transition-all w-full">
              Return to Home
            </button>
          </div>
        </div>
      ) : (
        <div className="w-full max-w-4xl bg-white rounded-[2rem] shadow-2xl border border-navy/10 overflow-hidden flex flex-col md:flex-row relative z-10 animate-in zoom-in-95 duration-200 my-8">

          {/* Mobile Close Button */}
          <button onClick={onClose} className="md:hidden absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white z-50">
            <X className="w-4 h-4" />
          </button>

          {/* Left Side */}
          <div className="md:w-5/12 bg-navy p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-glacier/20 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

            <div className="relative z-10">
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center shadow-lg mb-6 backdrop-blur-sm border border-white/20">
                <Factory className="w-6 h-6 text-lemon" />
              </div>
              <h2 className="text-3xl font-black text-white leading-tight mb-4">
                Join <span className="text-glacier">Villzone ERP</span>
              </h2>
              <p className="text-white/70 font-medium text-sm leading-relaxed">
                Register your interest to get your centralized factory and multi-branch network up and running.
              </p>
            </div>

            <div className="relative z-10 mt-12 md:mt-0 hidden sm:block">
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-white/80 text-sm font-medium">
                  <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20">1</div>
                  Fill Details
                </div>
                <div className="flex items-center gap-3 text-white/40 text-sm font-medium">
                  <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10">2</div>
                  Admin Review
                </div>
                <div className="flex items-center gap-3 text-white/40 text-sm font-medium">
                  <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10">3</div>
                  Setup Factory
                </div>
              </div>
            </div>
          </div>

          {/* Right Side (Form) */}
          <div className="md:w-7/12 p-8 sm:p-10 relative">
            <button onClick={onClose} className="hidden md:flex absolute top-6 right-6 w-8 h-8 rounded-full bg-workspace items-center justify-center text-navy/40 hover:text-navy hover:bg-navy/5 transition-colors">
              <X className="w-4 h-4" />
            </button>

            <div className="mb-8">
              <h3 className="text-2xl font-extrabold text-navy">Application Form</h3>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 text-red-700 text-sm font-bold rounded-xl border border-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-navy/70 uppercase tracking-wider mb-2">Company Name</label>
                <div className="relative">
                  <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-navy/30" />
                  <input
                    type="text"
                    name="companyName"
                    required
                    value={formData.companyName}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3 bg-workspace border border-navy/10 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-glacier focus:bg-white transition-all text-navy placeholder:text-navy/30"
                    placeholder="e.g. Acme Manufacturing"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy/70 uppercase tracking-wider mb-2">Contact Person</label>
                <div className="relative">
                  <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-navy/30" />
                  <input
                    type="text"
                    name="contactPerson"
                    required
                    value={formData.contactPerson}
                    onChange={handleChange}
                    className="w-full pl-12 pr-4 py-3 bg-workspace border border-navy/10 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-glacier focus:bg-white transition-all text-navy placeholder:text-navy/30"
                    placeholder="Full Name"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-navy/70 uppercase tracking-wider mb-2">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/30" />
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 bg-workspace border border-navy/10 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-glacier focus:bg-white transition-all text-navy placeholder:text-navy/30"
                      placeholder="you@company.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-navy/70 uppercase tracking-wider mb-2">Phone Number</label>
                  <div className="relative flex items-center">
                    <div className="absolute left-4 z-10 flex items-center gap-1">
                      <Phone className="w-4 h-4 text-navy/40" />
                      <span className="text-sm font-bold text-navy/60 border-r border-navy/10 pr-2 ml-1">+91</span>
                    </div>
                    <input
                      type="tel"
                      name="phone"
                      required
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full pl-[5.5rem] pr-4 py-3 bg-workspace border border-navy/10 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-glacier focus:bg-white transition-all text-navy placeholder:text-navy/30"
                      placeholder="8807585172"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-navy/70 uppercase tracking-wider mb-2">Registered Address (Optional)</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/30" />
                    <input
                      type="text"
                      name="registeredAddress"
                      value={formData.registeredAddress}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 bg-workspace border border-navy/10 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-glacier focus:bg-white transition-all text-navy placeholder:text-navy/30"
                      placeholder="Headquarters address"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-navy/70 uppercase tracking-wider mb-2">Expected Branches / Users</label>
                  <div className="relative">
                    <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/30" />
                    <input
                      type="number"
                      name="expectedUsers"
                      min="1"
                      value={formData.expectedUsers}
                      onChange={handleChange}
                      className="w-full pl-10 pr-4 py-3 bg-workspace border border-navy/10 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-glacier focus:bg-white transition-all text-navy placeholder:text-navy/30"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-navy/70 uppercase tracking-wider mb-2">Remarks (Optional)</label>
                <div className="relative">
                  <FileText className="absolute left-4 top-3 w-4 h-4 text-navy/30" />
                  <textarea
                    name="remarks"
                    rows={3}
                    value={formData.remarks}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 bg-workspace border border-navy/10 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-glacier focus:bg-white transition-all text-navy placeholder:text-navy/30 resize-none"
                    placeholder="Tell us a bit about your operations..."
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-navy hover:bg-navy-light text-white rounded-xl font-extrabold text-sm transition-all shadow-lg shadow-navy/20 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                  <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                ) : (
                  <>Submit Application <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </form>

            <p className="text-center text-xs text-navy/50 font-medium mt-6">
              Already have an account? <button onClick={onSwitchToLogin} className="text-glacier font-bold hover:underline">Sign in here</button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
