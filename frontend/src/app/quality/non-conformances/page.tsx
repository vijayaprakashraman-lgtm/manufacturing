'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AlertOctagon, Plus, Search, ArrowLeft, CheckCircle2, X } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function NonConformancesPage() {
  const [ncList, setNCList] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    locationId: '',
    category: 'RAW_MATERIAL_DEFECT',
    description: '',
    severity: 'HIGH',
    containmentAction: '',
    rootCause: '',
    correctiveAction: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [ncRes, lRes] = await Promise.all([
        apiRequest('/quality/non-conformances'),
        apiRequest('/locations'),
      ]);

      setNCList(ncRes.data.nonConformances || []);
      setLocations(lRes.data.locations || []);
      if (lRes.data.locations?.length > 0) setFormData(prev => ({ ...prev, locationId: lRes.data.locations[0].id }));
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch non-conformances');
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
    try {
      await apiRequest('/quality/non-conformances', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setSuccessMsg('Non-conformance case recorded successfully.');
      setIsModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to record non-conformance');
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <Link href="/quality/inspections" className="flex items-center gap-2 text-xs font-bold text-glacier hover:underline">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Quality Inspections</span>
      </Link>

      <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-red-700 bg-red-50 px-3 py-1 rounded-full w-fit mb-2 border border-red-200">
            <AlertOctagon className="w-3.5 h-3.5 text-red-700" />
            <span>CAPA Management & Corrective Actions</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Non-Conformance Cases</h1>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-lg transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Record Non-Conformance</span>
        </button>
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

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-hidden">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">NC Number / Category</th>
              <th className="py-4 px-6">Description</th>
              <th className="py-4 px-6">Location</th>
              <th className="py-4 px-6">Severity</th>
              <th className="py-4 px-6">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">Loading non-conformance cases...</td></tr>
            ) : ncList.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">No non-conformance cases recorded.</td></tr>
            ) : (
              ncList.map((nc) => (
                <tr key={nc.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6">
                    <p className="font-extrabold text-navy font-mono">{nc.ncNumber}</p>
                    <p className="text-[11px] text-navy/50">{nc.category}</p>
                  </td>
                  <td className="py-4 px-6 text-navy/80 max-w-xs truncate">{nc.description}</td>
                  <td className="py-4 px-6 font-bold text-navy">{nc.location?.name}</td>
                  <td className="py-4 px-6">
                    <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-red-100 text-red-800">{nc.severity}</span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-lemon/40 text-navy">{nc.status}</span>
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
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-navy/10">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-navy">Record Non-Conformance (CAPA)</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-navy/40 hover:text-navy"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Location</label>
                <select
                  required
                  value={formData.locationId}
                  onChange={(e) => setFormData({ ...formData, locationId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type.replace('_', ' ')})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Issue Category</label>
                <input
                  type="text"
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Description</label>
                <textarea
                  rows={2}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Detailed description of defect..."
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Containment Action</label>
                <input
                  type="text"
                  value={formData.containmentAction}
                  onChange={(e) => setFormData({ ...formData, containmentAction: e.target.value })}
                  placeholder="Immediate quarantine..."
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-lg">Save Non-Conformance</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

