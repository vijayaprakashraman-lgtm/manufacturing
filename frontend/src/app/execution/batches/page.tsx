'use client';

import React, { useState, useEffect } from 'react';
import { PlayCircle, Plus, Search, CheckCircle2, Play, CheckSquare, X } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function ExecutionBatchesPage() {
  const [batches, setBatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedBatch, setSelectedBatch] = useState<any>(null);
  const [isOutputModalOpen, setIsOutputModalOpen] = useState(false);
  const [outputQty, setOutputQty] = useState('500');

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/execution/batches?limit=500');
      setBatches(res.data.batches || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch execution batches');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const handleStartBatch = async (id: string) => {
    try {
      await apiRequest(`/execution/batches/${id}/start`, { method: 'POST' });
      setSuccessMsg('Production batch started.');
      fetchBatches();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to start batch');
    }
  };

  const handleIssueMaterials = async (batch: any) => {
    try {
      const batchId = batch.id || batch._id;
      const rmRes = await apiRequest('/raw-materials');
      const rawMaterials = rmRes.data.rawMaterials || [];
      if (rawMaterials.length === 0) {
        setErrorMsg('No raw materials found in catalog to issue.');
        return;
      }
      const issueItems = rawMaterials.slice(0, 2).map((rm: any) => ({
        rawMaterialId: rm.id || rm._id,
        issuedQuantity: '50',
      }));

      await apiRequest(`/execution/batches/${batchId}/material-issues`, {
        method: 'POST',
        body: JSON.stringify({
          items: issueItems,
        }),
      });
      setSuccessMsg('Materials issued and deducted from inventory.');
      fetchBatches();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to issue materials');
    }
  };

  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  const handleCompleteBatch = async (id: string) => {
    try {
      await apiRequest(`/execution/batches/${id}/complete`, { method: 'POST' });
      setSuccessMsg('Production batch completion approved! Actual raw materials deducted & finished goods posted to inventory.');
      fetchBatches();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to complete batch');
    }
  };

  const handleOpenReject = (batch: any) => {
    setSelectedBatch(batch);
    setRejectionReason('');
    setIsRejectModalOpen(true);
  };

  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest(`/execution/batches/${selectedBatch.id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ rejectionReason }),
      });
      setSuccessMsg('Production batch rejected. Zero inventory modifications made.');
      setIsRejectModalOpen(false);
      fetchBatches();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to reject batch');
    }
  };

  const handleOpenOutput = (batch: any) => {
    setSelectedBatch(batch);
    setOutputQty(String(batch.plannedQuantity || 500));
    setIsOutputModalOpen(true);
  };

  const handleSubmitOutput = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest(`/execution/batches/${selectedBatch.id}/output-reports`, {
        method: 'POST',
        body: JSON.stringify({ outputQuantity: outputQty }),
      });
      setSuccessMsg('Production output reported successfully.');
      setIsOutputModalOpen(false);
      fetchBatches();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to report output');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-navy/10 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <PlayCircle className="w-3.5 h-3.5 text-navy" />
            <span>Shop Floor Execution & Tracking</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Manufacturing Execution Batches</h1>
        </div>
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

      {/* Batches Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-hidden">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Batch Number</th>
              <th className="py-4 px-6">Product</th>
              <th className="py-4 px-6">Location</th>
              <th className="py-4 px-6">Assigned To</th>
              <th className="py-4 px-6">Planned Qty</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Execution Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={7} className="py-8 text-center text-navy/40 font-semibold">Loading manufacturing batches...</td></tr>
            ) : batches.length === 0 ? (
              <tr><td colSpan={7} className="py-8 text-center text-navy/40 font-semibold">No production batches found.</td></tr>
            ) : (
              batches.map((b) => (
                <tr key={b.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6 font-extrabold text-navy font-mono">{b.batchNumber}</td>
                  <td className="py-4 px-6 font-bold text-navy">{b.productId?.name || 'Product'}</td>
                  <td className="py-4 px-6 text-navy/80">{b.locationId?.name || 'Plant Location'}</td>
                  <td className="py-4 px-6">
                    {b.supervisorId?.fullName ? (
                      <span className="font-bold text-navy">{b.supervisorId.fullName}</span>
                    ) : (
                      <span className="text-[11px] font-bold text-navy/40">Unassigned</span>
                    )}
                  </td>
                  <td className="py-4 px-6 font-extrabold text-glacier">{b.plannedQuantity}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                      b.status === 'COMPLETED' || b.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                      b.status === 'REJECTED' ? 'bg-red-100 text-red-800' :
                      b.status === 'SUBMITTED_FOR_REVIEW' ? 'bg-lemon/40 text-navy border border-lemon/60' :
                      b.status === 'IN_PROGRESS' ? 'bg-glacier/20 text-navy' : 'bg-workspace text-navy/70 border border-navy/10'
                    }`}>
                      {b.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right space-x-2">
                    {b.status === 'PLANNED' && (
                      <button
                        onClick={() => handleStartBatch(b.id || b._id)}
                        className="px-3 py-1.5 bg-lemon hover:bg-lemon-hover text-navy border border-lemon/60 rounded-lg font-extrabold inline-flex items-center gap-1 shadow-sm"
                      >
                        <Play className="w-3 h-3" /> Start
                      </button>
                    )}
                    {(b.status === 'IN_PROGRESS' || b.status === 'MATERIAL_ISSUED') && (
                      <>
                        <button
                          onClick={() => handleIssueMaterials(b)}
                          className="px-3 py-1.5 bg-glacier/15 text-navy hover:bg-glacier rounded-lg font-bold border border-glacier/30"
                        >
                          Issue Mat.
                        </button>
                        <button
                          onClick={() => handleOpenOutput(b)}
                          className="px-3 py-1.5 bg-lemon hover:bg-lemon-hover text-navy rounded-lg font-extrabold border border-lemon/60"
                        >
                          Report Output
                        </button>
                      </>
                    )}
                    {b.status === 'SUBMITTED_FOR_REVIEW' && (
                      <>
                        <button
                          onClick={() => handleCompleteBatch(b.id)}
                          className="px-3 py-1.5 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg font-bold text-[11px] shadow-sm"
                        >
                          Approve Completion
                        </button>
                        <button
                          onClick={() => handleOpenReject(b)}
                          className="px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg font-bold text-[11px]"
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Output Report Modal */}
      {isOutputModalOpen && selectedBatch && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border border-navy/10">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-navy">Report Output - {selectedBatch.batchNumber}</h2>
              <button onClick={() => setIsOutputModalOpen(false)} className="text-navy/40 hover:text-navy"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmitOutput} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Accepted Output Quantity</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={outputQty}
                  onChange={(e) => setOutputQty(e.target.value)}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsOutputModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Submit Output Report</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {isRejectModalOpen && selectedBatch && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border border-navy/10">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-red-700">Reject Production Batch - {selectedBatch.batchNumber}</h2>
              <button onClick={() => setIsRejectModalOpen(false)} className="text-navy/40 hover:text-navy"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleConfirmReject} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Mandatory Rejection Reason</label>
                <textarea
                  required
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="State reason for rejecting batch (e.g. Chemical purity test failed, high moisture clumping)..."
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsRejectModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-lg">Confirm Rejection</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
