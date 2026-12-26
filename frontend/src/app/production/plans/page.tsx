'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { CalendarCheck, Plus, Search, CheckCircle2, XCircle, ArrowRight, X, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function ProductionPlansPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [boms, setBOMs] = useState<any[]>([]);
  const [workers, setWorkers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    locationId: '',
    productId: '',
    bomId: '',
    assignedWorkerId: '',
    targetQuantity: '500',
    priority: 'NORMAL',
    instructions: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pRes, lRes, prodRes, bomRes, empRes] = await Promise.all([
        apiRequest('/production/plans?limit=500'),
        apiRequest('/locations'),
        apiRequest('/products?limit=500'),
        apiRequest('/boms'),
        apiRequest('/employees?category=PRODUCTION_WORKER&limit=500'),
      ]);

      const rawPlans = pRes.data.plans || [];
      const mappedPlans = rawPlans.map((pl: any) => ({
        ...pl,
        id: pl.id || pl._id,
      }));
      setPlans(mappedPlans);

      const rawLocations = lRes.data.locations || (lRes.data ? (Array.isArray(lRes.data) ? lRes.data : [lRes.data]) : []);
      const mappedLocations = rawLocations.map((l: any) => ({
        ...l,
        id: l.id || l._id,
      }));
      setLocations(mappedLocations);

      const rawProducts = prodRes.data.products || [];
      const mappedProducts = rawProducts.map((p: any) => ({
        ...p,
        id: p.id || p._id,
      }));
      setProducts(mappedProducts);

      const rawBOMs = bomRes.data.boms || [];
      const mappedBOMs = rawBOMs.map((b: any) => ({
        ...b,
        id: b.id || b._id,
      }));
      setBOMs(mappedBOMs);

      const rawWorkers = empRes.data?.employees || [];
      const mappedWorkers = rawWorkers.map((w: any) => ({
        ...w,
        id: w.id || w._id,
      }));
      setWorkers(mappedWorkers);

      if (mappedLocations.length > 0) setFormData(prev => ({ ...prev, locationId: mappedLocations[0].id }));
      if (mappedProducts.length > 0) setFormData(prev => ({ ...prev, productId: mappedProducts[0].id }));
      if (mappedBOMs.length > 0) setFormData(prev => ({ ...prev, bomId: mappedBOMs[0].id }));
      if (mappedWorkers.length > 0) setFormData(prev => ({ ...prev, assignedWorkerId: mappedWorkers[0].id }));
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch production plans');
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
      await apiRequest('/production/plans', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setSuccessMsg('Production plan created successfully.');
      setIsModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create production plan');
    }
  };

  const handleApproveTaskRequest = async (id: string) => {
    try {
      await apiRequest(`/production/plans/${id}/approve-task`, { method: 'POST' });
      setSuccessMsg('Worker task request approved. Production authorized to start.');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to approve task request');
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await apiRequest(`/production/plans/${id}/approve`, { method: 'POST' });
      setSuccessMsg('Production plan approved.');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to approve plan');
    }
  };

  const handleConvertOrder = async (id: string) => {
    try {
      await apiRequest(`/production/plans/${id}/convert-order`, { method: 'POST', body: JSON.stringify({}) });
      setSuccessMsg('Production order scheduled successfully.');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to convert plan to order');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <CalendarCheck className="w-3.5 h-3.5 text-navy" />
            <span>Manufacturing Scheduling & Planning</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Production Plans & Orders</h1>
        </div>
        <button
          onClick={() => {
            setErrorMsg('');
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
        >
          <Plus className="w-4 h-4" />
          <span>Create Production Plan</span>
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

      {/* Plans Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-hidden">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Plan Number / Date</th>
              <th className="py-4 px-6">Product</th>
              <th className="py-4 px-6">Location</th>
              <th className="py-4 px-6">Assigned Worker</th>
              <th className="py-4 px-6">Target Qty</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={7} className="py-8 text-center text-navy/40 font-semibold">Loading production plans...</td></tr>
            ) : plans.length === 0 ? (
              <tr><td colSpan={7} className="py-8 text-center text-navy/40 font-semibold">No production plans found.</td></tr>
            ) : (
              plans.map((pl) => {
                const planId = pl.id || pl._id;
                const prodName = pl.productId?.name || pl.product?.name || 'Chemical Product';
                const locName = pl.locationId?.name || pl.location?.name || 'Plant Location';
                return (
                  <tr key={planId} className="hover:bg-glacier/5 transition-colors">
                    <td className="py-4 px-6">
                      <p className="font-extrabold text-navy font-mono">{pl.planNumber}</p>
                      <p className="text-[11px] text-navy/50">{new Date(pl.plannedDate || pl.createdAt || Date.now()).toLocaleDateString()}</p>
                    </td>
                    <td className="py-4 px-6 font-bold text-navy">{prodName}</td>
                    <td className="py-4 px-6 text-navy/80 font-medium">{locName}</td>
                    <td className="py-4 px-6">
                      {pl.assignedWorkerId?.fullName ? (
                        <div>
                          <p className="font-bold text-navy">{pl.assignedWorkerId.fullName}</p>
                          <p className="text-[10px] font-mono text-navy/50">{pl.assignedWorkerId.employeeId}</p>
                        </div>
                      ) : (
                        <span className="text-[11px] font-bold text-navy/40">Unassigned</span>
                      )}
                    </td>
                    <td className="py-4 px-6 font-extrabold text-glacier">{pl.targetQuantity}</td>
                    <td className="py-4 px-6">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                        pl.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                        pl.status === 'SCHEDULED' ? 'bg-glacier/20 text-navy' :
                        pl.status === 'PENDING_CREATION_APPROVAL' ? 'bg-lemon/40 text-navy border border-lemon/60' : 'bg-workspace text-navy/70 border border-navy/10'
                      }`}>
                        {pl.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      {pl.status === 'PENDING_CREATION_APPROVAL' && (
                        <button
                          onClick={() => handleApproveTaskRequest(planId)}
                          className="px-3 py-1.5 bg-lemon text-navy hover:bg-lemon-hover rounded-lg font-extrabold text-[11px] shadow-sm border border-lemon/60"
                        >
                          Approve Request
                        </button>
                      )}
                      {pl.status === 'DRAFT' && (
                        <button
                          onClick={() => handleApprove(planId)}
                          className="px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg font-bold"
                        >
                          Approve
                        </button>
                      )}
                      {(pl.status === 'APPROVED' || pl.status === 'SCHEDULED') && (
                        <button
                          onClick={() => handleConvertOrder(planId)}
                          className="px-3 py-1.5 bg-lemon hover:bg-lemon-hover text-navy rounded-lg font-extrabold text-[11px] border border-lemon/60 shadow-sm"
                        >
                          Schedule Order
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-navy/10">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-navy">Create Production Plan</h2>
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
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Production Location</label>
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
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Finished Product</label>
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
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Approved BOM Recipe</label>
                <select
                  required
                  value={formData.bomId}
                  onChange={(e) => setFormData({ ...formData, bomId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  {boms.map((b) => (
                    <option key={b.id} value={b.id}>{b.bomName} (v{b.versionNumber})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Assigned Product Maker (Worker)</label>
                <select
                  value={formData.assignedWorkerId}
                  onChange={(e) => setFormData({ ...formData, assignedWorkerId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  <option value="">-- Select Product Worker --</option>
                  {workers.map((w) => (
                    <option key={w.id || w._id} value={w.id || w._id}>{w.fullName} ({w.employeeId})</option>
                  ))}
                </select>
                {workers.length === 0 && (
                  <p className="text-[10px] font-bold text-amber-700 mt-1">
                    No Product Workers found. Add an employee with the Production Worker category first.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Target Quantity</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.targetQuantity}
                  onChange={(e) => setFormData({ ...formData, targetQuantity: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Save Plan Draft</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

