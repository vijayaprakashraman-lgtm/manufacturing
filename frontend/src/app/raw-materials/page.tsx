'use client';

import React, { useState, useEffect } from 'react';
import { Boxes, Plus, Search, CheckCircle2, X, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/services/api';

interface RawMaterial {
  id: string;
  materialCode: string;
  name: string;
  materialType: string;
  reorderLevel: number;
  estimatedPrice: number;
  status: string;
  category?: { name: string };
  baseUnit?: { symbol: string };
  _count?: { supplierMaterials: number };
}

export default function RawMaterialsPage() {
  const [materials, setMaterials] = useState<RawMaterial[]>([]);
  const [units, setUnits] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    materialCode: '',
    name: '',
    materialType: 'CHEMICAL',
    baseUnitId: '',
    reorderLevel: '100',
    estimatedPrice: '0',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams();
      if (search) query.append('search', search);

      const [matRes, unitRes] = await Promise.all([
        apiRequest(`/raw-materials?${query.toString()}`),
        apiRequest('/units'),
      ]);

      setMaterials(matRes.data.rawMaterials);
      setUnits(unitRes.data.units || []);
      if (unitRes.data.units?.length > 0) {
        setFormData(prev => ({ ...prev, baseUnitId: unitRes.data.units[0].id }));
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch raw materials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await apiRequest('/raw-materials', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setSuccessMsg('Raw material created successfully.');
      setIsModalOpen(false);
      setFormData({ materialCode: '', name: '', materialType: 'CHEMICAL', baseUnitId: units[0]?.id || '', reorderLevel: '100', estimatedPrice: '0' });
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create raw material');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <Boxes className="w-3.5 h-3.5 text-navy" />
            <span>Chemical & Packaging Ingredients</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Raw Material Management</h1>
        </div>
        <button
          onClick={() => {
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-md transition-all border border-lemon/60 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Raw Material</span>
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

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-navy/10">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search raw materials by code or name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Material Code / Name</th>
              <th className="py-4 px-6">Type</th>
              <th className="py-4 px-6">Base Unit</th>
              <th className="py-4 px-6">Est. Price</th>
              <th className="py-4 px-6">Reorder Level</th>
              <th className="py-4 px-6">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">Loading raw materials...</td></tr>
            ) : materials.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">No raw materials found.</td></tr>
            ) : (
              materials.map((m) => (
                <tr key={m.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6">
                    <p className="font-bold text-navy">{m.name}</p>
                    <p className="text-[11px] text-navy/40 font-mono">{m.materialCode}</p>
                  </td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-glacier/20 text-navy">
                      {m.materialType}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-navy/80">{m.baseUnit?.symbol || 'kg'}</td>
                  <td className="py-4 px-6 font-extrabold text-navy">${Number(m.estimatedPrice).toFixed(2)}</td>
                  <td className="py-4 px-6 font-semibold text-navy/70">{m.reorderLevel}</td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                      <CheckCircle2 className="w-3 h-3" /> {m.status}
                    </span>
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
              <h2 className="text-lg font-extrabold text-navy">Create Raw Material</h2>
              <button onClick={() => { setErrorMsg(''); setIsModalOpen(false); }} className="text-navy/40 hover:text-navy"><X className="w-5 h-5" /></button>
            </div>

            {errorMsg && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{errorMsg}</span>
              </div>
            )}
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Material Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Caustic Soda Flakes"
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Material Code</label>
                  <input
                    type="text"
                    required
                    value={formData.materialCode}
                    onChange={(e) => setFormData({ ...formData, materialCode: e.target.value })}
                    placeholder="RM-CAUSTIC-01"
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-mono font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Material Type</label>
                  <select
                    value={formData.materialType}
                    onChange={(e) => setFormData({ ...formData, materialType: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  >
                    <option value="CHEMICAL">Chemical</option>
                    <option value="OIL_OR_FAT">Oil or Fat</option>
                    <option value="FRAGRANCE">Fragrance</option>
                    <option value="COLOUR_OR_ADDITIVE">Colour or Additive</option>
                    <option value="PACKAGING">Packaging</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Base Unit</label>
                  <select
                    required
                    value={formData.baseUnitId}
                    onChange={(e) => setFormData({ ...formData, baseUnitId: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  >
                    <option value="">Select Unit</option>
                    {units.map((u) => (
                      <option key={u.id} value={u.id}>{u.name} ({u.symbol})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Reorder Level</label>
                  <input
                    type="number"
                    value={formData.reorderLevel}
                    onChange={(e) => setFormData({ ...formData, reorderLevel: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Estimated Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.estimatedPrice}
                    onChange={(e) => setFormData({ ...formData, estimatedPrice: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Save Raw Material</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

