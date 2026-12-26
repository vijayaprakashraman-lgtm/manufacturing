'use client';

import React, { useState, useEffect } from 'react';
import { ClipboardList, Plus, Search, CheckCircle2, X, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/services/api';

interface Purchase {
  id: string;
  purchaseNumber: string;
  purchaseDate: string;
  grandTotal: number;
  status: string;
  supplier?: { name: string };
  location?: { name: string };
  items: any[];
}

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [rawMaterials, setRawMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    supplierId: '',
    locationId: '',
    expectedDeliveryDate: '',
    supplierReference: '',
    notes: '',
    items: [{ rawMaterialId: '', orderedQuantity: '100', unitPrice: '10' }],
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pRes, sRes, lRes, rmRes] = await Promise.all([
        apiRequest('/purchases'),
        apiRequest('/suppliers'),
        apiRequest('/locations'),
        apiRequest('/raw-materials'),
      ]);

      setPurchases(pRes.data.purchases);
      setSuppliers(sRes.data.suppliers || []);
      setLocations(lRes.data.locations || []);
      setRawMaterials(rmRes.data.rawMaterials || []);

      if (sRes.data.suppliers?.length > 0) setFormData(prev => ({ ...prev, supplierId: sRes.data.suppliers[0].id }));
      if (lRes.data.locations?.length > 0) setFormData(prev => ({ ...prev, locationId: lRes.data.locations[0].id }));
      if (rmRes.data.rawMaterials?.length > 0) {
        setFormData(prev => ({ ...prev, items: [{ rawMaterialId: rmRes.data.rawMaterials[0].id, orderedQuantity: '100', unitPrice: String(rmRes.data.rawMaterials[0].estimatedPrice || 10) }] }));
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch purchases');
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
      await apiRequest('/purchases', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setSuccessMsg('Purchase order created successfully.');
      setIsModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create purchase order');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <ClipboardList className="w-3.5 h-3.5 text-navy" />
            <span>Procurement & Purchasing</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Purchase Orders</h1>
        </div>
        <button
          onClick={() => {
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-md transition-all border border-lemon/60 whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Create Purchase Order</span>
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

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">PO Number / Date</th>
              <th className="py-4 px-6">Supplier</th>
              <th className="py-4 px-6">Receiving Location</th>
              <th className="py-4 px-6">Grand Total</th>
              <th className="py-4 px-6">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">Loading purchase orders...</td></tr>
            ) : purchases.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">No purchase orders found.</td></tr>
            ) : (
              purchases.map((po) => (
                <tr key={po.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6">
                    <p className="font-extrabold text-navy font-mono">{po.purchaseNumber}</p>
                    <p className="text-[11px] text-navy/40">{new Date(po.purchaseDate).toLocaleDateString()}</p>
                  </td>
                  <td className="py-4 px-6 font-bold text-navy">{po.supplier?.name}</td>
                  <td className="py-4 px-6 text-navy/80">{po.location?.name}</td>
                  <td className="py-4 px-6 font-extrabold text-navy">${Number(po.grandTotal).toFixed(2)}</td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-glacier/20 text-navy">
                      {po.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-navy/10 my-8">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-navy">Create Purchase Order</h2>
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
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Supplier</label>
                <select
                  required
                  value={formData.supplierId}
                  onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  <option value="">Select Supplier</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Receiving Location</label>
                <select
                  required
                  value={formData.locationId}
                  onChange={(e) => setFormData({ ...formData, locationId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  <option value="">Select Location</option>
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type.replace('_', ' ')})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Raw Material Item</label>
                <select
                  required
                  value={formData.items[0].rawMaterialId}
                  onChange={(e) => {
                    const val = e.target.value;
                    const rm = rawMaterials.find(r => r.id === val);
                    setFormData({
                      ...formData,
                      items: [{ ...formData.items[0], rawMaterialId: val, unitPrice: String(rm?.estimatedPrice || 10) }],
                    });
                  }}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  <option value="">Select Raw Material</option>
                  {rawMaterials.map((rm) => (
                    <option key={rm.id} value={rm.id}>{rm.name} ({rm.materialCode})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Ordered Quantity</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.items[0].orderedQuantity}
                    onChange={(e) => setFormData({ ...formData, items: [{ ...formData.items[0], orderedQuantity: e.target.value }] })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Unit Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.items[0].unitPrice}
                    onChange={(e) => setFormData({ ...formData, items: [{ ...formData.items[0], unitPrice: e.target.value }] })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Submit Purchase Order</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

