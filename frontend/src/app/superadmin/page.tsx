'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Building2,
  GitBranch,
  CheckCircle2,
  XCircle,
  PlusCircle,
  Shield,
  Layers,
  ArrowUpRight,
  Sparkles,
  TrendingUp,
  History,
  Eye,
  Settings
} from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function SuperAdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [recentBusinesses, setRecentBusinesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSuperAdminData = async () => {
      try {
        setLoading(true);
        const [statsRes, businessesRes] = await Promise.all([
          apiRequest('/super-admin/stats'),
          apiRequest('/super-admin/businesses?limit=5'),
        ]);

        setStats(statsRes.data);
        setRecentBusinesses(businessesRes.data.businesses || []);
      } catch (err) {
        console.error('Failed to load Super Admin dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSuperAdminData();
  }, []);

  return (
    <div className="space-y-6 sm:space-y-8 max-w-full overflow-hidden">
      {/* Super Admin Welcome Banner */}
      <div className="bg-gradient-to-r from-navy via-navy to-navy-light rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-white shadow-xl relative overflow-hidden border border-white/10">
        <div className="absolute right-0 top-0 w-64 h-64 sm:w-96 sm:h-96 bg-glacier/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lemon text-navy text-[11px] sm:text-xs font-extrabold shadow-sm border border-lemon/60">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Highest Level Central Authority</span>
          </div>
          <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
            VILLZONE ERP – Super Admin Command Center
          </h1>
          <p className="text-white/80 text-xs sm:text-sm leading-relaxed font-medium">
            Centralized authority to create business accounts, assign and enforce branch limits, manage tenant lifecycle (Active, Inactive, Deactivated), and monitor global branch allocations.
          </p>
          <Link
            href="/superadmin/registrations"
            className="p-4 sm:p-5 rounded-2xl border border-navy/15 hover:border-glacier hover:bg-glacier/5 transition-all flex items-center justify-between group col-span-1 sm:col-span-2 lg:col-span-1"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-extrabold text-navy group-hover:text-glacier">Pending Requests</h4>
                <p className="text-[11px] sm:text-xs text-navy/60 font-medium">Review & approve newly applied business forms.</p>
              </div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-navy/40 group-hover:text-glacier shrink-0" />
          </Link>
        </div>
      </div>

      {/* 6 Key Statistic Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {/* Total Businesses */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-navy/10 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-navy text-white flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4 sm:w-5 sm:h-5 text-glacier" />
            </div>
            <span className="text-[9px] sm:text-[10px] font-extrabold uppercase px-1.5 sm:px-2 py-0.5 rounded-full bg-navy/5 text-navy whitespace-nowrap">
              Total
            </span>
          </div>
          <h3 className="text-navy/60 text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">Total Businesses</h3>
          <p className="text-xl sm:text-2xl font-extrabold text-navy mt-0.5 sm:mt-1">{stats?.totalBusinesses || 0}</p>
        </div>

        {/* Active Businesses */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-navy/10 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-[9px] sm:text-[10px] font-extrabold uppercase px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">
              Live
            </span>
          </div>
          <h3 className="text-navy/60 text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">Active Accounts</h3>
          <p className="text-xl sm:text-2xl font-extrabold text-emerald-700 mt-0.5 sm:mt-1">{stats?.activeBusinesses || 0}</p>
        </div>

        {/* Inactive Businesses */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-navy/10 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
              <XCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-[9px] sm:text-[10px] font-extrabold uppercase px-1.5 sm:px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 whitespace-nowrap">
              Blocked
            </span>
          </div>
          <h3 className="text-navy/60 text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">Inactive / Blocked</h3>
          <p className="text-xl sm:text-2xl font-extrabold text-red-700 mt-0.5 sm:mt-1">{stats?.inactiveBusinesses || 0}</p>
        </div>

        {/* Total Branches */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-navy/10 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-glacier/15 text-navy flex items-center justify-center shrink-0">
              <GitBranch className="w-4 h-4 sm:w-5 sm:h-5 text-glacier" />
            </div>
            <span className="text-[9px] sm:text-[10px] font-extrabold uppercase px-1.5 sm:px-2 py-0.5 rounded-full bg-glacier/10 text-navy whitespace-nowrap">
              Branches
            </span>
          </div>
          <h3 className="text-navy/60 text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">Total Branches</h3>
          <p className="text-xl sm:text-2xl font-extrabold text-navy mt-0.5 sm:mt-1">{stats?.totalBranches || 0}</p>
        </div>

        {/* Total Allocated Limits */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-navy/10 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-lemon/30 text-navy flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-navy" />
            </div>
            <span className="text-[9px] sm:text-[10px] font-extrabold uppercase px-1.5 sm:px-2 py-0.5 rounded-full bg-lemon/40 text-navy whitespace-nowrap">
              Allocated
            </span>
          </div>
          <h3 className="text-navy/60 text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">Allocated Limits</h3>
          <p className="text-xl sm:text-2xl font-extrabold text-navy mt-0.5 sm:mt-1">{stats?.totalAllocatedBranchLimits || 0}</p>
        </div>

        {/* Available Branch Slots */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-navy/10 hover:shadow-md transition-shadow col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="text-[9px] sm:text-[10px] font-extrabold uppercase px-1.5 sm:px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">
              Open Slots
            </span>
          </div>
          <h3 className="text-navy/60 text-[10px] sm:text-xs font-bold uppercase tracking-wider truncate">Available Slots</h3>
          <p className="text-xl sm:text-2xl font-extrabold text-blue-700 mt-0.5 sm:mt-1">{stats?.totalAvailableBranchSlots || 0}</p>
          <Link
            href="/superadmin/registrations"
            className="p-4 sm:p-5 rounded-2xl border border-navy/15 hover:border-glacier hover:bg-glacier/5 transition-all flex items-center justify-between group col-span-1 sm:col-span-2 lg:col-span-1"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-extrabold text-navy group-hover:text-glacier">Pending Requests</h4>
                <p className="text-[11px] sm:text-xs text-navy/60 font-medium">Review & approve newly applied business forms.</p>
              </div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-navy/40 group-hover:text-glacier shrink-0" />
          </Link>
        </div>
      </div>

      {/* Quick Actions Panel */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-navy/10 shadow-sm space-y-4">
        <h2 className="text-xs sm:text-sm font-extrabold text-navy uppercase tracking-wider">Super Admin Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <Link
            href="/superadmin/businesses/create"
            className="p-4 sm:p-5 rounded-2xl border border-navy/15 hover:border-glacier hover:bg-glacier/5 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-lemon text-navy flex items-center justify-center font-bold shrink-0">
                <PlusCircle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-extrabold text-navy group-hover:text-glacier">Create Business</h4>
                <p className="text-[11px] sm:text-xs text-navy/60 font-medium">Provision new business account & set limit.</p>
              </div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-navy/40 group-hover:text-glacier shrink-0" />
          </Link>

          <Link
            href="/superadmin/businesses"
            className="p-4 sm:p-5 rounded-2xl border border-navy/15 hover:border-glacier hover:bg-glacier/5 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-glacier/20 text-navy flex items-center justify-center font-bold shrink-0">
                <Building2 className="w-5 h-5 text-glacier" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-extrabold text-navy group-hover:text-glacier">Manage Businesses</h4>
                <p className="text-[11px] sm:text-xs text-navy/60 font-medium">View, edit, activate/deactivate, adjust quotas.</p>
              </div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-navy/40 group-hover:text-glacier shrink-0" />
          </Link>

          <Link
            href="/superadmin/roles"
            className="p-4 sm:p-5 rounded-2xl border border-navy/15 hover:border-glacier hover:bg-glacier/5 transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-lemon/40 text-navy flex items-center justify-center font-bold shrink-0">
                <Shield className="w-5 h-5 text-navy" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-extrabold text-navy group-hover:text-glacier">Role & Login Limits</h4>
                <p className="text-[11px] sm:text-xs text-navy/60 font-medium">Add roles & set account / login limits.</p>
              </div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-navy/40 group-hover:text-glacier shrink-0" />
          </Link>

          <Link
            href="/superadmin/audit-logs"
            className="p-4 sm:p-5 rounded-2xl border border-navy/15 hover:border-glacier hover:bg-glacier/5 transition-all flex items-center justify-between group col-span-1 sm:col-span-2 lg:col-span-1"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-navy text-white flex items-center justify-center font-bold shrink-0">
                <History className="w-5 h-5 text-lemon" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-extrabold text-navy group-hover:text-glacier">System Audit Logs</h4>
                <p className="text-[11px] sm:text-xs text-navy/60 font-medium">Track administrative actions and security events.</p>
              </div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-navy/40 group-hover:text-glacier shrink-0" />
          </Link>
          <Link
            href="/superadmin/registrations"
            className="p-4 sm:p-5 rounded-2xl border border-navy/15 hover:border-glacier hover:bg-glacier/5 transition-all flex items-center justify-between group col-span-1 sm:col-span-2 lg:col-span-1"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-extrabold text-navy group-hover:text-glacier">Pending Requests</h4>
                <p className="text-[11px] sm:text-xs text-navy/60 font-medium">Review & approve newly applied business forms.</p>
              </div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-navy/40 group-hover:text-glacier shrink-0" />
          </Link>
        </div>
      </div>

      {/* Recent Business Accounts Table */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm border border-navy/10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 sm:mb-6">
          <div>
            <h2 className="font-extrabold text-sm sm:text-base text-navy">Recent Business Accounts</h2>
            <p className="text-[11px] sm:text-xs text-navy/60 font-medium">Overview of active & managed tenant businesses</p>
          </div>
          <Link
            href="/superadmin/businesses"
            className="text-xs font-bold text-glacier hover:text-navy transition-colors flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View All Businesses &rarr;</span>
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-navy/40 font-medium">Loading business accounts...</div>
        ) : recentBusinesses.length === 0 ? (
          <div className="p-8 text-center text-xs text-navy/40 font-medium">No business accounts created yet. Click "Create Business" to add one.</div>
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
                    <th className="p-3.5 sm:p-4 text-right rounded-r-xl whitespace-nowrap">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/5 font-semibold text-navy">
                  {recentBusinesses.map((b) => (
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
                      <td className="p-3.5 sm:p-4 font-extrabold text-xs sm:text-sm text-navy whitespace-nowrap">{b.branchLimit} Branches</td>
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
                        <Link
                          href={`/superadmin/businesses/${b.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-navy/5 hover:bg-navy text-navy hover:text-white font-bold transition-all text-xs shrink-0"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Manage</span>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
