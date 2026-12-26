'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRightLeft, Plus, ArrowLeft, CheckCircle2, X, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function StockTransfersPage() {
  const [transfers, setTransfers] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [rawMaterials, setRawMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    sourceLocationId: '',
    destLocationId: '',
    notes: '',
    items: [{ itemType: 'RAW_MATERIAL', itemId: '', requestedQty: '50' }],
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [lRes, rmRes, tRes] = await Promise.all([
        apiRequest('/locations'),
        apiRequest('/raw-materials'),
        apiRequest('/inventory/transfers'),
      ]);

      setLocations(lRes.data.locations || []);
      setRawMaterials(rmRes.data.rawMaterials || []);
      setTransfers(tRes.data.transfers || []);

      if (lRes.data.locations?.length > 1) {
        setFormData(prev => ({
          ...prev,
          sourceLocationId: lRes.data.locations[0].id,
          destLocationId: lRes.data.locations[1].id,
        }));
      }
      if (rmRes.data.rawMaterials?.length > 0) {
        setFormData(prev => ({
          ...prev,
          items: [{ itemType: 'RAW_MATERIAL', itemId: rmRes.data.rawMaterials[0].id, requestedQty: '50' }],
        }));
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch transfer data');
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
      await apiRequest('/inventory/transfers', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setSuccessMsg('Stock transfer request created successfully.');
      setIsModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create stock transfer');
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await apiRequest(`/inventory/transfers/${id}/approve`, { method: 'POST' });
      setSuccessMsg('Transfer approved by Owner.');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to approve transfer');
    }
  };

  const handleDispatch = async (id: string) => {
    try {
      await apiRequest(`/inventory/transfers/${id}/dispatch`, { method: 'POST' });
      setSuccessMsg('Transfer dispatched. Stock moved to In-Transit.');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to dispatch transfer');
    }
  };

  const handleReceive = async (id: string) => {
    try {
      await apiRequest(`/inventory/transfers/${id}/receive`, { method: 'POST' });
      setSuccessMsg('Transfer received. Destination inventory updated.');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to receive transfer');
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <Link href="/inventory" className="flex items-center gap-2 text-xs font-bold text-glacier hover:underline">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Inventory Dashboard</span>
      </Link>

      <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <ArrowRightLeft className="w-3.5 h-3.5 text-navy" />
            <span>Inter-Warehouse Logistics</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Stock Transfers</h1>
        </div>
        <button
          onClick={() => {
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
        >
          <Plus className="w-4 h-4" />
          <span>New Stock Transfer</span>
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

      {/* Transfer List Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Transfer Number</th>
              <th className="py-4 px-6">Source Location</th>
              <th className="py-4 px-6">Destination Location</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">Loading stock transfers...</td></tr>
            ) : transfers.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">No stock transfers recorded yet.</td></tr>
            ) : (
              transfers.map((tr) => (
                <tr key={tr.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6 font-extrabold text-navy font-mono">{tr.transferNumber}</td>
                  <td className="py-4 px-6 font-bold text-navy">{tr.sourceLocationId?.name || tr.sourceLocation?.name}</td>
                  <td className="py-4 px-6 font-bold text-navy">{tr.destLocationId?.name || tr.destLocation?.name}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                      tr.status === 'RECEIVED' ? 'bg-emerald-100 text-emerald-800' :
                      tr.status === 'DISPATCHED' ? 'bg-glacier/20 text-navy' :
                      tr.status === 'APPROVED' ? 'bg-lemon/40 text-navy' : 'bg-workspace text-navy/70 border border-navy/10'
                    }`}>
                      {tr.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right space-x-2">
                    {tr.status === 'PENDING_OWNER_APPROVAL' && (
                      <button
                        onClick={() => handleApprove(tr.id)}
                        className="px-3 py-1.5 bg-lemon hover:bg-lemon-hover text-navy rounded-lg text-[11px] font-extrabold shadow-sm border border-lemon/60"
                      >
                        Owner Approve
                      </button>
                    )}
                    {tr.status === 'APPROVED' && (
                      <button
                        onClick={() => handleDispatch(tr.id)}
                        className="px-3 py-1.5 bg-glacier text-navy hover:bg-glacier/90 rounded-lg text-[11px] font-extrabold shadow-sm"
                      >
                        Dispatch Stock
                      </button>
                    )}
                    {tr.status === 'DISPATCHED' && (
                      <button
                        onClick={() => handleReceive(tr.id)}
                        className="px-3 py-1.5 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg text-[11px] font-bold shadow-sm transition-colors"
                      >
                        Confirm Receipt
                      </button>
                    )}
                    {tr.status === 'RECEIVED' && (
                      <span className="text-emerald-700 font-extrabold text-[11px] inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Stock Updated
                      </span>
                    )}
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
              <h2 className="text-lg font-extrabold text-navy">Create Stock Transfer Request</h2>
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
                  value={formData.sourceLocationId}
                  onChange={(e) => setFormData({ ...formData, sourceLocationId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type.replace('_', ' ')})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Destination Location</label>
                <select
                  required
                  value={formData.destLocationId}
                  onChange={(e) => setFormData({ ...formData, destLocationId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type.replace('_', ' ')})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Raw Material Item</label>
                <select
                  required
                  value={formData.items[0].itemId}
                  onChange={(e) => setFormData({ ...formData, items: [{ ...formData.items[0], itemId: e.target.value }] })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  <option value="">Select Material</option>
                  {rawMaterials.map((rm) => (
                    <option key={rm.id} value={rm.id}>{rm.name} ({rm.materialCode})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Requested Quantity</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.items[0].requestedQty}
                  onChange={(e) => setFormData({ ...formData, items: [{ ...formData.items[0], requestedQty: e.target.value }] })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Submit Transfer Request</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

