'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/services/api';
import { Building2, Mail, Phone, Users, CheckCircle2, XCircle, Clock, Search } from 'lucide-react';

import { useRouter } from 'next/navigation';

interface Registration {
  _id: string;
  companyName: string;
  contactPerson: string;
  email: string;
  phone: string;
  registeredAddress?: string;
  expectedUsers: number;
  remarks: string;
  status: 'PENDING' | 'CONTACTED' | 'APPROVED' | 'REJECTED';
  createdAt: string;
}

export default function RegistrationsPage() {
  const router = useRouter();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/registrations');
      setRegistrations(res.data || []);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch registrations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleStatusUpdate = async (id: string, newStatus: string) => {
    const targetReg = registrations.find(r => r._id === id);
    if (!confirm(`Are you sure you want to change the status to ${newStatus}?`)) return;

    try {
      await apiRequest(`/registrations/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });

      // If approved, jump to create business form with pre-filled parameters
      if (newStatus === 'APPROVED' && targetReg) {
        const params = new URLSearchParams({
          name: targetReg.companyName,
          email: targetReg.email,
          contactPerson: targetReg.contactPerson,
          contactNumber: targetReg.phone,
          registeredAddress: targetReg.registeredAddress || '',
        });
        router.push(`/superadmin/businesses/create?${params.toString()}`);
        return;
      }

      fetchRegistrations();
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  const filteredRegistrations = registrations.filter(reg =>
    reg.companyName.toLowerCase().includes(search.toLowerCase()) ||
    reg.contactPerson.toLowerCase().includes(search.toLowerCase()) ||
    reg.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-black text-navy">Pending Requests</h1>
          <p className="text-navy/60 font-medium text-sm mt-1">Review and manage incoming business applications.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-navy/40" />
          <input
            type="text"
            placeholder="Search registrations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-navy/10 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-glacier"
          />
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-sm font-bold rounded-xl border border-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-glacier/30 border-t-glacier rounded-full animate-spin"></div>
        </div>
      ) : filteredRegistrations.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-navy/10 text-center">
          <Building2 className="w-12 h-12 text-navy/20 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-navy">No registrations found</h3>
          <p className="text-navy/60 font-medium mt-2">When businesses apply through the portfolio page, they will appear here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRegistrations.map((reg) => (
            <div key={reg._id} className="bg-white rounded-3xl border border-navy/10 overflow-hidden hover:shadow-xl hover:shadow-navy/5 transition-all">
              <div className="p-6 border-b border-navy/5 relative">
                <span className={`absolute top-6 right-6 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                  reg.status === 'PENDING' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                  reg.status === 'CONTACTED' ? 'bg-glacier/20 text-navy border border-glacier/30' :
                  reg.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                  'bg-red-100 text-red-700 border border-red-200'
                }`}>
                  {reg.status}
                </span>

                <h3 className="text-lg font-black text-navy pr-20">{reg.companyName}</h3>
                <p className="text-sm font-medium text-navy/60 mt-1 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {new Date(reg.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-workspace flex items-center justify-center border border-navy/5">
                    <UserCircle className="w-4 h-4 text-navy/50" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-navy/40 uppercase tracking-wider">Contact Person</p>
                    <p className="text-sm font-bold text-navy">{reg.contactPerson}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-workspace flex items-center justify-center border border-navy/5">
                    <Mail className="w-4 h-4 text-navy/50" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-navy/40 uppercase tracking-wider">Email</p>
                    <p className="text-sm font-bold text-navy">{reg.email}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-workspace flex items-center justify-center border border-navy/5">
                    <Phone className="w-4 h-4 text-navy/50" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-navy/40 uppercase tracking-wider">Phone</p>
                    <p className="text-sm font-bold text-navy">{reg.phone}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-workspace flex items-center justify-center border border-navy/5">
                    <Users className="w-4 h-4 text-navy/50" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-navy/40 uppercase tracking-wider">Expected Users</p>
                    <p className="text-sm font-bold text-navy">{reg.expectedUsers} Users</p>
                  </div>
                </div>

                {reg.remarks && (
                  <div className="pt-2">
                    <p className="text-[10px] font-bold text-navy/40 uppercase tracking-wider mb-1">Remarks</p>
                    <p className="text-sm font-medium text-navy bg-workspace p-3 rounded-xl border border-navy/5">
                      {reg.remarks}
                    </p>
                  </div>
                )}
              </div>

              <div className="p-4 bg-workspace border-t border-navy/5 flex flex-col gap-2">
                {reg.status === 'APPROVED' && (
                  <a
                    href={`https://wa.me/91${reg.phone}?text=${encodeURIComponent(
                      `Hello ${reg.contactPerson},\n\nYour application for *${reg.companyName}* has been APPROVED! Your Villzone ERP business account has been provisioned.\n\nThank you for choosing Villzone ERP!`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2 bg-[#25D366] hover:bg-[#1ebd5a] text-white text-xs font-bold rounded-lg transition-colors flex items-center justify-center gap-1.5 shadow-sm"
                  >
                    <Phone className="w-3.5 h-3.5" /> Notify via WhatsApp
                  </a>
                )}

                <div className="flex gap-2">
                  {reg.status === 'PENDING' && (
                    <button
                      onClick={() => handleStatusUpdate(reg._id, 'CONTACTED')}
                      className="flex-1 py-2 bg-glacier text-white text-xs font-bold rounded-lg hover:bg-glacier-dark transition-colors"
                    >
                      Mark Contacted
                    </button>
                  )}
                  {reg.status !== 'APPROVED' && reg.status !== 'REJECTED' && (
                    <>
                      <button
                        onClick={() => handleStatusUpdate(reg._id, 'APPROVED')}
                        className="flex-1 py-2 bg-emerald-500 text-white text-xs font-bold rounded-lg hover:bg-emerald-600 transition-colors flex items-center justify-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(reg._id, 'REJECTED')}
                        className="flex-1 py-2 bg-white border border-red-200 text-red-600 text-xs font-bold rounded-lg hover:bg-red-50 transition-colors flex items-center justify-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Just adding a quick placeholder for UserCircle icon that was missed from imports
function UserCircle(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="8" r="5"></circle>
      <path d="M20 21a8 8 0 0 0-16 0"></path>
    </svg>
  );
}
