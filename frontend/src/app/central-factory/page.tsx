'use client';

import React, { useState, useEffect } from 'react';
import { Factory, MapPin, Phone, Mail, Users, Warehouse, CheckCircle2, ShieldCheck } from 'lucide-react';
import { apiRequest } from '@/services/api';

interface FactoryData {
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
  manager?: { id: string; fullName: string; email: string };
  _count?: { users: number; inventories: number; productions: number };
}

export default function CentralFactoryPage() {
  const [factory, setFactory] = useState<FactoryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchFactory = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/locations/central-factory');
      setFactory(res.data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch central factory details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFactory();
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-navy/50 font-semibold">Loading central factory details...</div>;
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Banner */}
      <div className="bg-gradient-to-r from-navy via-navy to-navy-light rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-white/10">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-lemon text-navy flex items-center justify-center font-extrabold shadow-2xl shrink-0 border border-navy/20">
            <Factory className="w-10 h-10 text-navy" />
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-lemon text-navy text-xs font-extrabold mb-2 border border-lemon/60 shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5 text-navy" />
              <span>Primary Manufacturing Plant</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">{factory?.name}</h1>
            <p className="text-white/80 text-xs mt-1 font-medium">Plant Code: <strong className="text-white">{factory?.code}</strong> | Status: <span className="text-emerald-400 font-bold">Operational</span></p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-navy/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-glacier/15 text-navy flex items-center justify-center border border-glacier/30">
              <Users className="w-5 h-5 text-glacier" />
            </div>
            <div>
              <p className="text-xs text-navy/60 font-bold uppercase tracking-wider">Assigned Employees</p>
              <h3 className="text-xl font-extrabold text-navy">{factory?._count?.users || 0} Workers</h3>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-navy/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-lemon/20 text-navy flex items-center justify-center border border-lemon/40">
              <Warehouse className="w-5 h-5 text-navy" />
            </div>
            <div>
              <p className="text-xs text-navy/60 font-bold uppercase tracking-wider">Inventory SKUs</p>
              <h3 className="text-xl font-extrabold text-navy">{factory?._count?.inventories || 0} Items</h3>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-navy/10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-glacier/15 text-navy flex items-center justify-center border border-glacier/30">
              <Factory className="w-5 h-5 text-glacier" />
            </div>
            <div>
              <p className="text-xs text-navy/60 font-bold uppercase tracking-wider">Production Batches</p>
              <h3 className="text-xl font-extrabold text-navy">{factory?._count?.productions || 0} Batches</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Details Box */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-navy/10 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Plant Location Name</h3>
            <p className="text-sm font-semibold text-navy/90">{factory?.name}</p>
          </div>
          <div>
            <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Plant Code</h3>
            <p className="text-sm font-semibold text-navy/90">{factory?.code}</p>
          </div>
          <div>
            <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Physical Address</h3>
            <div className="flex items-start gap-2 text-sm text-navy/80 mt-1 font-medium">
              <MapPin className="w-4 h-4 text-glacier shrink-0 mt-0.5" />
              <span>{factory?.address}, {factory?.city}, {factory?.state} {factory?.postalCode}, {factory?.country}</span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Contact Number</h3>
            <div className="flex items-center gap-2 text-sm text-navy/80 mt-1 font-medium">
              <Phone className="w-4 h-4 text-glacier shrink-0" />
              <span>{factory?.contactNumber || 'Not specified'}</span>
            </div>
          </div>
          <div>
            <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Factory Email</h3>
            <div className="flex items-center gap-2 text-sm text-navy/80 mt-1 font-medium">
              <Mail className="w-4 h-4 text-glacier shrink-0" />
              <span>{factory?.email || 'Not specified'}</span>
            </div>
          </div>
          <div>
            <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Assigned Manager</h3>
            <p className="text-sm font-extrabold text-navy mt-1">{factory?.manager?.fullName || 'Unassigned (Supervised by Owner)'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

