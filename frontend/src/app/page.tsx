'use client';

import React, { useEffect, useState } from 'react';
import {
  Factory,
  MapPin,
  Package,
  Users,
  TrendingUp,
  DollarSign,
  CheckCircle2,
  Clock,
  Sparkles,
  GitBranch,
  Target,
  Boxes,
  Truck,
  PlusCircle,
  FileText,
  ArrowUpRight
} from 'lucide-react';
import { apiRequest } from '@/services/api';
import Link from 'next/link';

export default function DashboardPage() {
  const [data, setData] = useState<any>(null);
  const [batches, setBatches] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {}
    }

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [reportRes, batchesRes, locationsRes] = await Promise.all([
          apiRequest('/reports/dashboard'),
          apiRequest('/execution/batches'),
          apiRequest('/locations'),
        ]);

        setData(reportRes.data);
        setBatches(batchesRes.data.batches || []);
        setLocations(locationsRes.data.locations || []);
      } catch (err) {
        console.error('Failed to load dashboard metrics', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const overview = data?.overview || {};

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-navy via-navy to-navy-light rounded-3xl p-8 text-white shadow-xl relative overflow-hidden border border-white/10">
        <div className="absolute right-0 top-0 w-96 h-96 bg-glacier/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-lemon text-navy text-xs font-extrabold mb-4 shadow-sm border border-lemon/60">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Owner / Super Admin Control Hub</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2 text-white">
            Welcome back, {user?.fullName || 'Super Admin Owner'}
          </h1>
          <p className="text-white/80 text-sm leading-relaxed font-medium">
            Full administrative control over central factory operations, {locations.length} multi-branch locations, overall consolidated reporting, manager staff oversight, product rate fixing, and global inventory distribution.
          </p>
        </div>
      </div>

      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-navy/10 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-glacier/15 text-navy flex items-center justify-center">
              <Factory className="w-6 h-6 text-glacier" />
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1 border border-emerald-200">
              <TrendingUp className="w-3 h-3" /> Live
            </span>
          </div>
          <h3 className="text-navy/60 text-xs font-bold uppercase tracking-wider">Active Batches</h3>
          <p className="text-2xl font-extrabold text-navy mt-1">
            {batches.length} Batches
          </p>
          <p className="text-xs text-navy/50 mt-2 font-medium">Central Factory & All Branches</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-navy/10 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-lemon/20 text-navy flex items-center justify-center">
              <MapPin className="w-6 h-6 text-navy" />
            </div>
            <span className="text-xs font-bold text-navy bg-workspace px-2.5 py-1 rounded-full border border-navy/10">
              {locations.length} Branches
            </span>
          </div>
          <h3 className="text-navy/60 text-xs font-bold uppercase tracking-wider">Location Setup</h3>
          <p className="text-2xl font-extrabold text-navy mt-1">
            {locations.length} Locations
          </p>
          <p className="text-xs text-navy/50 mt-2 font-medium">Multi-branch location management</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-navy/10 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-glacier/15 text-glacier flex items-center justify-center">
              <Package className="w-6 h-6 text-glacier" />
            </div>
            <span className="text-xs font-bold text-navy bg-glacier/15 px-2.5 py-1 rounded-full">
              {overview.totalProducts || 0} SKUs
            </span>
          </div>
          <h3 className="text-navy/60 text-xs font-bold uppercase tracking-wider">Catalog & Rates</h3>
          <p className="text-2xl font-extrabold text-navy mt-1">
            {overview.totalProducts || 0} Products
          </p>
          <p className="text-xs text-navy/50 mt-2 font-medium">Owner product rate fixing & BOMs</p>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-navy/10 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full flex items-center gap-1 border border-emerald-200">
              <TrendingUp className="w-3 h-3" /> All Branch Sales
            </span>
          </div>
          <h3 className="text-navy/60 text-xs font-bold uppercase tracking-wider">Total Revenue</h3>
          <p className="text-2xl font-extrabold text-navy mt-1">
            ₹{Number(overview.totalRevenue || 0).toLocaleString()}
          </p>
          <p className="text-xs text-navy/50 mt-2 font-medium">Collected: ₹{Number(overview.totalCollected || 0).toLocaleString()}</p>
        </div>
      </div>

      {/* Owner Command Options (Full Manager Capabilities + Multi-Branch Management) */}
      <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider">Owner Multi-Branch Control Panel</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/branch-dashboard" className="p-4 rounded-2xl border border-navy/15 hover:border-glacier hover:bg-glacier/5 transition-all flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-2">
              <Users className="w-5 h-5 text-glacier" />
              <ArrowUpRight className="w-4 h-4 text-navy/40 group-hover:text-glacier" />
            </div>
            <div>
              <h4 className="text-xs font-extrabold text-navy group-hover:text-glacier">Manager Command Hub</h4>
              <p className="text-[11px] text-navy/60 font-semibold mt-0.5">Approve completions, assign worker/marketing targets & fix rates.</p>
            </div>
          </Link>

          <Link href="/locations" className="p-4 rounded-2xl border border-navy/15 hover:border-glacier hover:bg-glacier/5 transition-all flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-2">
              <GitBranch className="w-5 h-5 text-navy" />
              <ArrowUpRight className="w-4 h-4 text-navy/40 group-hover:text-glacier" />
            </div>
            <div>
              <h4 className="text-xs font-extrabold text-navy group-hover:text-glacier">Branch & Location Mgmt</h4>
              <p className="text-[11px] text-navy/60 font-semibold mt-0.5">Create branches, assign managers & staff permissions.</p>
            </div>
          </Link>

          <Link href="/reports" className="p-4 rounded-2xl border border-navy/15 hover:border-glacier hover:bg-glacier/5 transition-all flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-2">
              <FileText className="w-5 h-5 text-emerald-700" />
              <ArrowUpRight className="w-4 h-4 text-navy/40 group-hover:text-glacier" />
            </div>
            <div>
              <h4 className="text-xs font-extrabold text-navy group-hover:text-glacier">Consolidated Reports</h4>
              <p className="text-[11px] text-navy/60 font-semibold mt-0.5">Overall multi-branch manufacturing, inventory & sales reports.</p>
            </div>
          </Link>

          <Link href="/inventory/transfers" className="p-4 rounded-2xl border border-navy/15 hover:border-glacier hover:bg-glacier/5 transition-all flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-2">
              <Truck className="w-5 h-5 text-amber-700" />
              <ArrowUpRight className="w-4 h-4 text-navy/40 group-hover:text-glacier" />
            </div>
            <div>
              <h4 className="text-xs font-extrabold text-navy group-hover:text-glacier">Inter-Branch Stock Transfers</h4>
              <p className="text-[11px] text-navy/60 font-semibold mt-0.5">Approve and dispatch stock between central factory & branches.</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Production & Multi-Branch Network Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-navy/10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-extrabold text-base text-navy">All Branch Manufacturing Queue</h2>
              <p className="text-xs text-navy/60 font-medium">Real-time execution queue across central factory and branch plants</p>
            </div>
            <Link href="/execution/batches" className="text-xs font-bold text-glacier hover:text-navy transition-colors flex items-center gap-1">
              <span>Execution Center &rarr;</span>
            </Link>
          </div>

          <div className="space-y-4">
            {loading ? (
              <div className="p-8 text-center text-xs text-navy/40 font-medium">Loading batch queue...</div>
            ) : batches.length === 0 ? (
              <div className="p-8 text-center text-xs text-navy/40 font-medium">No active production batches found.</div>
            ) : (
              batches.slice(0, 4).map((batch) => (
                <div key={batch.id} className="p-4 rounded-2xl bg-workspace border border-navy/10 hover:bg-glacier/5 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-navy bg-white px-2.5 py-1 rounded-lg shadow-sm border border-navy/10 font-mono">
                        {batch.batchNumber}
                      </span>
                      <h4 className="text-xs font-bold text-navy">{batch.product?.name || 'Production Batch'}</h4>
                    </div>
                    <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${
                      batch.status === 'COMPLETED' || batch.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                      batch.status === 'IN_PROGRESS' ? 'bg-glacier/20 text-navy' : 'bg-lemon/40 text-navy'
                    }`}>
                      {batch.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-navy/60 mb-2 font-medium">
                    <span>Planned Qty: <strong className="text-navy">{batch.plannedQuantity}</strong></span>
                    <span>Actual Qty: <strong className="text-navy">{batch.actualQuantity ?? 0}</strong></span>
                    <span>Location: <strong className="text-navy">{batch.location?.name || 'Central Factory'}</strong></span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Multi-Branch Network Card */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-navy/10">
            <h2 className="font-extrabold text-base text-navy mb-4">Multi-Branch Network</h2>
            <div className="space-y-3">
              {locations.slice(0, 5).map((loc) => (
                <div key={loc.id} className="flex items-center justify-between p-3 rounded-2xl bg-workspace border border-navy/10">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-4 h-4 text-glacier" />
                    <div>
                      <p className="text-xs font-bold text-navy">{loc.name}</p>
                      <p className="text-[10px] text-navy/50 font-medium">Code: {loc.code} ({loc.type.replace('_', ' ')})</p>
                    </div>
                  </div>
                  <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" /> Active
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

