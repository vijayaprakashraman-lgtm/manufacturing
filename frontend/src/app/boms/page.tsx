'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileSpreadsheet, Plus, Search, Eye, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { apiRequest } from '@/services/api';

interface BOM {
  id: string;
  bomCode: string;
  bomName: string;
  versionNumber: number;
  outputQuantity: number;
  status: string;
  product?: { name: string; sku: string };
  outputUnit?: { symbol: string };
}

export default function BOMsPage() {
  const [boms, setBoms] = useState<BOM[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchBOMs = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams();
      if (search) query.append('search', search);
      if (statusFilter) query.append('status', statusFilter);

      const res = await apiRequest(`/boms?${query.toString()}`);
      setBoms(res.data.boms);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch BOMs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBOMs();
  }, [search, statusFilter]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <FileSpreadsheet className="w-3.5 h-3.5 text-navy" />
            <span>Product Formulations & Recipes</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Bill of Materials (BOM)</h1>
        </div>
        <Link
          href="/boms/add"
          className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all w-fit border border-lemon/60"
        >
          <Plus className="w-4 h-4" />
          <span>Create New BOM</span>
        </Link>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-navy/10 flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search BOMs by code or recipe name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30 focus:border-glacier font-semibold"
          />
        </div>
        <div className="w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
          >
            <option value="">All Statuses</option>
            <option value="DRAFT">Draft</option>
            <option value="PENDING_APPROVAL">Pending Approval</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">BOM Code / Name</th>
              <th className="py-4 px-6">Finished Product</th>
              <th className="py-4 px-6">Version</th>
              <th className="py-4 px-6">Output Yield</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">Loading bill of materials...</td></tr>
            ) : boms.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">No bill of materials found.</td></tr>
            ) : (
              boms.map((b) => (
                <tr key={b.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6">
                    <p className="font-extrabold text-navy">{b.bomName}</p>
                    <p className="text-[11px] text-navy/50 font-mono">{b.bomCode}</p>
                  </td>
                  <td className="py-4 px-6 font-bold text-navy">{b.product?.name || 'Unassigned'}</td>
                  <td className="py-4 px-6 font-mono font-extrabold text-glacier">v{b.versionNumber}</td>
                  <td className="py-4 px-6 font-bold text-navy/80">{b.outputQuantity} {b.outputUnit?.symbol || 'kg'}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                      b.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                      b.status === 'PENDING_APPROVAL' ? 'bg-lemon/40 text-navy' :
                      b.status === 'REJECTED' ? 'bg-red-100 text-red-800' : 'bg-workspace text-navy/70 border border-navy/10'
                    }`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    {b.id ? (
                      <Link
                        href={`/boms/${b.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-glacier/15 text-navy hover:bg-glacier hover:text-navy rounded-lg text-[11px] font-bold transition-colors border border-glacier/30"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </Link>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-navy/5 text-navy/40">
                        <Eye className="w-3.5 h-3.5" /> Unavailable
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

