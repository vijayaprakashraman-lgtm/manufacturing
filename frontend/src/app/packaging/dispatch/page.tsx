'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Send, Plus, Search, ArrowLeft, CheckCircle2, X, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function DispatchPreparationPage() {
  const [dispatches, setDispatches] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    locationId: '',
    destinationDetails: 'Regional Distribution Hub A',
    productId: '',
    quantity: '250',
    notes: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [dRes, lRes, pRes] = await Promise.all([
        apiRequest('/packaging/dispatch-preparations'),
        apiRequest('/locations'),
        apiRequest('/products'),
      ]);

      setDispatches(dRes.data.dispatches || []);
      setLocations(lRes.data.locations || []);
      setProducts(pRes.data.products || []);

      if (lRes.data.locations?.length > 0) setFormData(prev => ({ ...prev, locationId: lRes.data.locations[0].id }));
      if (pRes.data.products?.length > 0) setFormData(prev => ({ ...prev, productId: pRes.data.products[0].id }));
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch dispatch preparations');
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
      await apiRequest('/packaging/dispatch-preparations', {
        method: 'POST',
        body: JSON.stringify({
          locationId: formData.locationId,
          destinationDetails: formData.destinationDetails,
          notes: formData.notes,
          items: [{ productId: formData.productId, quantity: formData.quantity }],
        }),
      });
      setSuccessMsg('Dispatch preparation record created successfully.');
      setIsModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create dispatch preparation');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <Send className="w-3.5 h-3.5 text-navy" />
            <span>Finished Goods Outbound Logistics</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Dispatch Preparation</h1>
        </div>
        <button
          onClick={() => {
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
        >
          <Plus className="w-4 h-4" />
          <span>New Dispatch Prep</span>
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
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Dispatch Number</th>
              <th className="py-4 px-6">Source Location</th>
              <th className="py-4 px-6">Destination</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Items Count</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">Loading dispatch preparations...</td></tr>
            ) : dispatches.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">No dispatch preparations recorded.</td></tr>
            ) : (
              dispatches.map((d) => (
                <tr key={d.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6 font-extrabold text-navy font-mono">{d.dispatchNumber}</td>
                  <td className="py-4 px-6 font-bold text-navy">{d.location?.name}</td>
                  <td className="py-4 px-6 text-navy/80">{d.destinationDetails}</td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-glacier/20 text-navy">{d.status}</span>
                  </td>
                  <td className="py-4 px-6 text-right font-extrabold text-glacier">{d.items?.length || 0}</td>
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
              <h2 className="text-lg font-extrabold text-navy">Prepare Finished Goods Dispatch</h2>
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
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Source Location</label>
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
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Destination Details</label>
                <input
                  type="text"
                  required
                  value={formData.destinationDetails}
                  onChange={(e) => setFormData({ ...formData, destinationDetails: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Product</label>
                <select
                  required
                  value={formData.productId}
                  onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Quantity to Dispatch</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Save Dispatch Prep</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

