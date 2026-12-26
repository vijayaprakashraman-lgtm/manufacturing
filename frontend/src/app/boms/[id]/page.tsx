'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { FileSpreadsheet, ArrowLeft, CheckCircle2, XCircle, Send, Check, Calculator, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function BOMDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [bom, setBOM] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Calculator state
  const [targetOutput, setTargetOutput] = useState('250');
  const [calcResult, setCalcResult] = useState<any>(null);
  const [calculating, setCalculating] = useState(false);

  const fetchBOM = async () => {
    try {
      setLoading(true);
      const res = await apiRequest(`/boms/${id}`);
      setBOM(res.data);
      setTargetOutput(String(res.data.outputQuantity || 100));
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch BOM details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchBOM();
  }, [id]);

  const handleAction = async (action: 'submit' | 'approve' | 'reject') => {
    setErrorMsg('');
    try {
      await apiRequest(`/boms/${id}/${action}`, {
        method: 'POST',
        body: JSON.stringify({ comments: action === 'reject' ? 'Needs formulation review' : 'Approved by owner' }),
      });
      setSuccessMsg(`BOM ${action}ed successfully.`);
      fetchBOM();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || `Failed to ${action} BOM`);
    }
  };

  const handleCalculate = async () => {
    setCalculating(true);
    try {
      const res = await apiRequest(`/boms/${id}/calculate`, {
        method: 'POST',
        body: JSON.stringify({ targetOutputQuantity: targetOutput }),
      });
      setCalcResult(res.data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Calculation failed');
    } finally {
      setCalculating(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-navy/50 font-semibold">Loading BOM details...</div>;
  }

  if (!bom) {
    return <div className="p-8 text-center text-red-600 font-bold">BOM not found.</div>;
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <button
        onClick={() => router.push('/boms')}
        className="flex items-center gap-2 text-xs font-bold text-glacier hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to BOM List</span>
      </button>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-navy via-navy to-navy-light rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-white/10">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-lemon text-navy flex items-center justify-center font-extrabold shadow-2xl shrink-0 border border-navy/20">
            <FileSpreadsheet className="w-10 h-10 text-navy" />
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-lemon text-navy text-xs font-extrabold mb-2 border border-lemon/60 shadow-sm">
              <span>Version v{bom.versionNumber}</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">{bom.bomName}</h1>
            <p className="text-white/80 text-xs mt-1 font-medium">Code: <strong className="text-white font-mono">{bom.bomCode}</strong> | Product: <span className="text-lemon font-bold">{bom.product?.name}</span></p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {bom.status === 'DRAFT' && (
            <button
              onClick={() => handleAction('submit')}
              className="px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all flex items-center gap-2 border border-lemon/60"
            >
              <Send className="w-4 h-4" /> Submit for Approval
            </button>
          )}
          {bom.status === 'PENDING_APPROVAL' && (
            <>
              <button
                onClick={() => handleAction('approve')}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Approve
              </button>
              <button
                onClick={() => handleAction('reject')}
                className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center gap-1.5"
              >
                <XCircle className="w-4 h-4" /> Reject
              </button>
            </>
          )}
          <span className={`px-4 py-2 rounded-xl text-xs font-extrabold ${
            bom.status === 'APPROVED' ? 'bg-emerald-600 text-white' : 'bg-lemon text-navy border border-lemon/60'
          }`}>
            {bom.status}
          </span>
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

      {/* Materials Breakdown */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-navy/10 space-y-6">
        <h2 className="text-base font-extrabold text-navy pb-3 border-b border-navy/10">Bill of Materials Ingredients</h2>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-3 px-4">#</th>
              <th className="py-3 px-4">Raw Material</th>
              <th className="py-3 px-4">Required Qty</th>
              <th className="py-3 px-4">Wastage %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {bom.items.map((item: any, idx: number) => (
              <tr key={item.id} className="hover:bg-glacier/5">
                <td className="py-3 px-4 font-mono font-extrabold text-navy">{idx + 1}</td>
                <td className="py-3 px-4 font-extrabold text-navy">{item.rawMaterial?.name} ({item.rawMaterial?.materialCode})</td>
                <td className="py-3 px-4 font-extrabold text-glacier">{item.requiredQuantity}</td>
                <td className="py-3 px-4 text-navy/70">{item.wastagePercentage}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* BOM Scaling Calculator */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-navy/10 space-y-6">
        <div className="flex items-center gap-2 pb-3 border-b border-navy/10">
          <Calculator className="w-5 h-5 text-glacier" />
          <h2 className="text-base font-extrabold text-navy">BOM Scaling & Cost Estimator</h2>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="flex-1 w-full">
            <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Target Output Quantity</label>
            <input
              type="number"
              step="0.01"
              value={targetOutput}
              onChange={(e) => setTargetOutput(e.target.value)}
              className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
            />
          </div>
          <div className="w-full md:w-auto pt-6">
            <button
              onClick={handleCalculate}
              disabled={calculating}
              className="w-full md:w-auto px-6 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
            >
              {calculating ? 'Calculating...' : 'Calculate Scaled Requirements'}
            </button>
          </div>
        </div>

        {calcResult && (
          <div className="p-6 rounded-2xl bg-workspace border border-navy/10 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-navy">Scaling Factor: {calcResult.scaleFactor.toFixed(2)}x</h3>
              <p className="text-xs font-extrabold text-glacier">Total Estimated Cost: ₹{calcResult.totalEstimatedCost.toFixed(2)}</p>
            </div>
            <table className="w-full text-left border-collapse bg-white rounded-xl overflow-hidden border border-navy/10">
              <thead>
                <tr className="bg-navy text-white text-[10px] font-extrabold uppercase tracking-wider">
                  <th className="py-2.5 px-3">Material</th>
                  <th className="py-2.5 px-3">Scaled Qty</th>
                  <th className="py-2.5 px-3">Unit Price</th>
                  <th className="py-2.5 px-3">Estimated Cost</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy/10 text-xs font-medium">
                {calcResult.scaledItems.map((si: any, i: number) => (
                  <tr key={i}>
                    <td className="py-2.5 px-3 font-bold text-navy">{si.rawMaterialName}</td>
                    <td className="py-2.5 px-3 font-extrabold">{si.scaledQuantity.toFixed(2)} {si.unit}</td>
                    <td className="py-2.5 px-3">₹{si.unitPrice.toFixed(2)}</td>
                    <td className="py-2.5 px-3 font-extrabold text-navy">₹{si.estimatedCost.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

