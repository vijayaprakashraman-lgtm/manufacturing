'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/services/api';
import {
  PlayCircle,
  CheckCircle2,
  Clock,
  Send,
  History,
  AlertCircle,
  Package,
  Layers,
  Sparkles,
  Play,
  Coffee,
  Square,
  Timer,
  Search
} from 'lucide-react';

interface Batch {
  id: string;
  batchNumber: string;
  plannedQuantity: number;
  actualQuantity?: number;
  status: string;
  createdAt: string;
  productId?: { id: string; name: string; sku: string };
  variantId?: { variantName: string };
  supervisorId?: { fullName: string } | null;
  assignedTo?: { fullName?: string; employeeId?: string } | null;
  assignedToName?: string;
  workStatus?: 'NOT_STARTED' | 'WORKING' | 'ON_BREAK' | 'ENDED';
  workStartTime?: string | null;
  workEndTime?: string | null;
  workSegmentStart?: string | null;
  breakStartTime?: string | null;
  totalWorkMinutes?: number;
  totalBreakMinutes?: number;
  breakCount?: number;
  breaks?: Array<{ startedAt: string; endedAt?: string | null; durationMinutes?: number }>;
}

const formatDuration = (totalSeconds: number) => {
  const secs = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(secs / 3600);
  const mins = Math.floor((secs % 3600) / 60);
  const rem = secs % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
};

const getWorkSeconds = (batch: Batch, now: number) => {
  let seconds = Number(batch.totalWorkMinutes || 0) * 60;
  if (batch.workStatus === 'WORKING' && batch.workSegmentStart) {
    seconds += Math.max(0, (now - new Date(batch.workSegmentStart).getTime()) / 1000);
  }
  return seconds;
};

const getBreakSeconds = (batch: Batch, now: number) => {
  let seconds = Number(batch.totalBreakMinutes || 0) * 60;
  if (batch.workStatus === 'ON_BREAK' && batch.breakStartTime) {
    seconds += Math.max(0, (now - new Date(batch.breakStartTime).getTime()) / 1000);
  }
  return seconds;
};

export default function WorkerDashboardPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Reporting State
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);
  const [outputQty, setOutputQty] = useState('');
  const [resourcesUsedNotes, setResourcesUsedNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [workActionBusy, setWorkActionBusy] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [historyFilter, setHistoryFilter] = useState<'ALL' | 'ACTIVE' | 'PENDING' | 'COMPLETED'>('ALL');

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleWorkAction = async (batch: Batch, action: 'start' | 'break' | 'resume' | 'end') => {
    setErrorMsg('');
    setSuccessMsg('');
    setWorkActionBusy(`${batch.id}:${action}`);
    try {
      const res = await apiRequest(`/execution/batches/${batch.id}/work/${action}`, {
        method: 'POST',
        body: JSON.stringify({}),
      });
      setSuccessMsg(res.message || 'Work session updated.');
      await fetchBatches();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update work session');
    } finally {
      setWorkActionBusy(null);
    }
  };

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/execution/batches?limit=500');
      const rawBatches = res.data?.batches || [];
      const allBatches: Batch[] = rawBatches.map((b: any) => ({
        ...b,
        id: b.id || b._id,
      }));
      setBatches(allBatches);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch assigned production batches');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  const handleSubmitOutput = async (e: React.FormEvent) => {
    e.preventDefault();
    const batchId = selectedBatch?.id || (selectedBatch as any)?._id;
    if (!selectedBatch || !batchId || !outputQty) {
      setErrorMsg('Invalid batch ID or output quantity.');
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      await apiRequest(`/execution/batches/${batchId}/output-reports`, {
        method: 'POST',
        body: JSON.stringify({
          outputQuantity: parseFloat(outputQty),
          notes: resourcesUsedNotes ? `Resources Taken & Notes: ${resourcesUsedNotes}` : 'Output submitted by Product Maker',
        }),
      });

      setSuccessMsg(`Batch ${selectedBatch.batchNumber} output submitted! Status: Waiting for Manager Completion Approval.`);
      setSelectedBatch(null);
      setOutputQty('');
      setResourcesUsedNotes('');
      fetchBatches();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit output report');
    } finally {
      setSubmitting(false);
    }
  };

  const searchText = search.trim().toLowerCase();
  const matchesSearch = (b: Batch) =>
    !searchText ||
    String(b.batchNumber || '').toLowerCase().includes(searchText) ||
    String(b.productId?.name || '').toLowerCase().includes(searchText) ||
    String(b.assignedToName || b.assignedTo?.fullName || b.supervisorId?.fullName || '').toLowerCase().includes(searchText);

  const activeBatches = batches.filter(
    (b) => (b.status === 'PLANNED' || b.status === 'IN_PROGRESS' || b.status === 'MATERIAL_ISSUED') && matchesSearch(b)
  );
  const pendingApprovalBatches = batches.filter((b) => b.status === 'SUBMITTED_FOR_REVIEW');
  const completedBatches = batches.filter((b) => b.status === 'COMPLETED');
  const historyBatches = batches.filter((b) => {
    if (!matchesSearch(b)) return false;
    if (historyFilter === 'ACTIVE') return ['PLANNED', 'IN_PROGRESS', 'MATERIAL_ISSUED'].includes(b.status);
    if (historyFilter === 'PENDING') return b.status === 'SUBMITTED_FOR_REVIEW';
    if (historyFilter === 'COMPLETED') return b.status === 'COMPLETED';
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3.5 py-1.5 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-navy" />
            <span>Product Maker Workspace</span>
          </div>
          <h1 className="text-2xl font-black text-navy tracking-tight">Single-Screen Production Hub</h1>
        </div>

        {/* Quick Shift Counter */}
        <div className="flex items-center gap-3">
          <div className="bg-workspace p-3.5 rounded-2xl border border-navy/10 text-center min-w-[100px]">
            <span className="block text-[10px] font-extrabold text-navy/50 uppercase tracking-wider">Active</span>
            <span className="text-xl font-black text-navy">{activeBatches.length}</span>
          </div>
          <div className="bg-workspace p-3.5 rounded-2xl border border-navy/10 text-center min-w-[100px]">
            <span className="block text-[10px] font-extrabold text-amber-700 uppercase tracking-wider">Pending Appr.</span>
            <span className="text-xl font-black text-amber-700">{pendingApprovalBatches.length}</span>
          </div>
          <div className="bg-workspace p-3.5 rounded-2xl border border-navy/10 text-center min-w-[100px]">
            <span className="block text-[10px] font-extrabold text-emerald-700 uppercase tracking-wider">Completed</span>
            <span className="text-xl font-black text-emerald-700">{completedBatches.length}</span>
          </div>
        </div>
      </div>

      {/* Search + Clear Flow Guide */}
      <div className="bg-white p-4 rounded-2xl border border-navy/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:max-w-sm">
          <Search className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search batch, product or employee..."
            className="w-full pl-10 pr-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-navy/60">
          <span className="px-2.5 py-1 rounded-lg bg-glacier/15">1. Start Work</span>
          <span>&rarr;</span>
          <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-900">2. Break / Resume</span>
          <span>&rarr;</span>
          <span className="px-2.5 py-1 rounded-lg bg-navy text-white">3. End Task</span>
          <span>&rarr;</span>
          <span className="px-2.5 py-1 rounded-lg bg-lemon/40">4. Submit Output</span>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Left Column: Active & Assigned Batches (Start & End Actions) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
                <PlayCircle className="w-4 h-4 text-glacier" />
                <span>Active & Assigned Batches</span>
              </h2>
              <span className="text-xs font-extrabold text-navy/50 bg-workspace px-3 py-1 rounded-full">
                {activeBatches.length} Available
              </span>
            </div>

            {loading ? (
              <p className="text-xs font-bold text-navy/40 py-8 text-center">Loading production queue...</p>
            ) : activeBatches.length === 0 ? (
              <div className="p-8 text-center bg-workspace/50 rounded-2xl border border-dashed border-navy/15">
                <Package className="w-8 h-8 text-navy/30 mx-auto mb-2" />
                <p className="text-xs font-bold text-navy/60">No active production batches assigned right now.</p>
                <p className="text-[11px] text-navy/40 mt-1">Check back when the Branch Manager schedules new batches.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeBatches.map((batch) => (
                  <div
                    key={batch.id}
                    className="p-5 rounded-2xl bg-workspace border border-navy/10 hover:border-glacier/40 transition-all space-y-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className="text-[10px] font-extrabold text-navy/50 uppercase tracking-wider font-mono">
                          {batch.batchNumber}
                        </span>
                        <h3 className="text-base font-extrabold text-navy mt-0.5">
                          {batch.productId?.name || 'Chemical Product Batch'}
                        </h3>
                        {(batch.assignedToName || batch.assignedTo?.fullName || batch.supervisorId?.fullName) && (
                          <span className="text-[11px] font-semibold text-navy/60 block mt-0.5">
                            Assigned to: {batch.assignedToName || batch.assignedTo?.fullName || batch.supervisorId?.fullName}
                          </span>
                        )}
                        {batch.variantId?.variantName && (
                          <span className="text-[11px] font-semibold text-navy/60 block mt-0.5">
                            Variant: {batch.variantId.variantName}
                          </span>
                        )}
                      </div>
                      <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                        batch.status === 'IN_PROGRESS' || batch.status === 'MATERIAL_ISSUED'
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-glacier/20 text-navy border border-glacier/40'
                      }`}>
                        {batch.status.replace('_', ' ')}
                      </span>
                    </div>

                    {/* Manager's Estimated Quantity Card */}
                    <div className="p-3.5 rounded-xl bg-white border border-navy/10 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-navy/40" />
                        <span className="text-xs font-bold text-navy/70">Estimated Qty (Set by Manager):</span>
                      </div>
                      <span className="text-sm font-black text-navy">{batch.plannedQuantity} Units</span>
                    </div>

                    {/* Worker Work Session: Start Work -> Live Hours -> Break/Resume -> End Task */}
                    <div className={`p-4 rounded-xl border ${
                      batch.workStatus === 'ON_BREAK'
                        ? 'bg-amber-50/70 border-amber-200'
                        : batch.workStatus === 'WORKING'
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : 'bg-white border-navy/10'
                    }`}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <Timer className="w-4 h-4 text-navy/60" />
                          <span className="text-[11px] font-extrabold text-navy uppercase tracking-wider">
                            {batch.workStatus === 'NOT_STARTED' && 'Work not started'}
                            {batch.workStatus === 'WORKING' && 'Working now'}
                            {batch.workStatus === 'ON_BREAK' && 'On break'}
                            {batch.workStatus === 'ENDED' && 'Task ended'}
                          </span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <span className="block text-[9px] font-extrabold text-navy/50 uppercase tracking-wider">Working Hours</span>
                            <span className="font-mono text-lg font-black text-navy">
                              {formatDuration(getWorkSeconds(batch, now))}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="block text-[9px] font-extrabold text-navy/50 uppercase tracking-wider">Break Time</span>
                            <span className="font-mono text-sm font-black text-amber-700">
                              {formatDuration(getBreakSeconds(batch, now))}
                            </span>
                          </div>
                        </div>
                      </div>

                      {batch.workStatus === 'ON_BREAK' && batch.breakStartTime && (
                        <p className="text-[11px] font-bold text-amber-800 mt-2">
                          Current break: {formatDuration((now - new Date(batch.breakStartTime).getTime()) / 1000)}
                          {' · '}Breaks taken: {batch.breakCount || 0}
                        </p>
                      )}
                      {batch.workStatus === 'ENDED' && (
                        <p className="text-[11px] font-bold text-emerald-800 mt-2">
                          Total worked: {formatDuration(Number(batch.totalWorkMinutes || 0) * 60)}
                          {' · '}Total break: {formatDuration(Number(batch.totalBreakMinutes || 0) * 60)}
                          {' · '}Breaks: {batch.breakCount || 0}
                        </p>
                      )}

                      {Array.isArray(batch.breaks) && batch.breaks.filter((b) => b.endedAt).length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {batch.breaks.filter((b) => b.endedAt).map((b, idx) => (
                            <span key={idx} className="text-[10px] font-semibold text-navy/60 bg-white border border-navy/10 px-2 py-0.5 rounded-lg">
                              Break {idx + 1}: {formatDuration(Number(b.durationMinutes || 0) * 60)}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="pt-3 mt-3 border-t border-navy/10 flex flex-wrap items-center justify-end gap-2">
                        {batch.workStatus === 'NOT_STARTED' && (
                          <button
                            type="button"
                            disabled={workActionBusy !== null}
                            onClick={() => handleWorkAction(batch, 'start')}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-[11px] rounded-xl transition-all flex items-center gap-1.5"
                          >
                            <Play className="w-3.5 h-3.5" /> Start Work
                          </button>
                        )}
                        {batch.workStatus === 'WORKING' && (
                          <>
                            <button
                              type="button"
                              disabled={workActionBusy !== null}
                              onClick={() => handleWorkAction(batch, 'break')}
                              className="px-4 py-2 bg-amber-100 hover:bg-amber-200 disabled:opacity-50 text-amber-900 font-extrabold text-[11px] rounded-xl border border-amber-300 transition-all flex items-center gap-1.5"
                            >
                              <Coffee className="w-3.5 h-3.5" /> Take Break
                            </button>
                            <button
                              type="button"
                              disabled={workActionBusy !== null}
                              onClick={() => handleWorkAction(batch, 'end')}
                              className="px-4 py-2 bg-navy hover:bg-navy/90 disabled:opacity-50 text-white font-extrabold text-[11px] rounded-xl transition-all flex items-center gap-1.5"
                            >
                              <Square className="w-3.5 h-3.5" /> End Task
                            </button>
                          </>
                        )}
                        {batch.workStatus === 'ON_BREAK' && (
                          <>
                            <button
                              type="button"
                              disabled={workActionBusy !== null}
                              onClick={() => handleWorkAction(batch, 'resume')}
                              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-[11px] rounded-xl transition-all flex items-center gap-1.5"
                            >
                              <PlayCircle className="w-3.5 h-3.5" /> Resume Work
                            </button>
                            <button
                              type="button"
                              disabled={workActionBusy !== null}
                              onClick={() => handleWorkAction(batch, 'end')}
                              className="px-4 py-2 bg-navy hover:bg-navy/90 disabled:opacity-50 text-white font-extrabold text-[11px] rounded-xl transition-all flex items-center gap-1.5"
                            >
                              <Square className="w-3.5 h-3.5" /> End Task
                            </button>
                          </>
                        )}
                        {batch.workStatus === 'ENDED' && (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Work session completed
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Action Buttons: Start or End Batch (existing flow preserved) */}
                    <div className="pt-2 flex items-center justify-end gap-3">
                      {batch.status === 'PLANNED' ? (
                        <span className="px-4 py-2 bg-workspace text-navy/50 font-bold text-[11px] rounded-xl border border-navy/10 flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5" />
                          Assigned work &middot; press Start Work above to begin
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setSelectedBatch(batch)}
                          className="px-5 py-2.5 bg-navy hover:bg-navy/90 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-2"
                        >
                          <Send className="w-4 h-4 text-lemon" />
                          <span>End Batch & Submit Output</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Output Submission Form OR Pending Approval Status */}
        <div className="lg:col-span-5 space-y-6">
          {selectedBatch ? (
            <div className="bg-white p-6 rounded-3xl border border-lemon/60 shadow-lg relative overflow-hidden">
              <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-4">
                <div>
                  <span className="text-[10px] font-extrabold text-navy/50 uppercase tracking-wider">End Batch Entry</span>
                  <h2 className="text-base font-extrabold text-navy">{selectedBatch.batchNumber}</h2>
                </div>
                <button
                  onClick={() => setSelectedBatch(null)}
                  className="text-navy/40 hover:text-navy text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSubmitOutput} className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                    Product Name
                  </label>
                  <p className="text-xs font-bold text-navy/80 bg-workspace p-3 rounded-xl border border-navy/10">
                    {selectedBatch.productId?.name || 'Chemical Product'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-extrabold text-navy uppercase tracking-wider mb-1">
                      Estimated Qty
                    </label>
                    <p className="text-xs font-black text-navy bg-workspace p-3 rounded-xl border border-navy/10">
                      {selectedBatch.plannedQuantity} Units
                    </p>
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold text-navy uppercase tracking-wider mb-1">
                      Completed Output Qty *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="any"
                      value={outputQty}
                      onChange={(e) => setOutputQty(e.target.value)}
                      placeholder="e.g. 500"
                      className="w-full p-2.5 bg-white border border-navy/20 rounded-xl text-xs font-black text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                    Resources & Materials Taken / Notes
                  </label>
                  <textarea
                    rows={3}
                    value={resourcesUsedNotes}
                    onChange={(e) => setResourcesUsedNotes(e.target.value)}
                    placeholder="e.g. 50kg LABSA consumed, 10kg Soda Ash used..."
                    className="w-full p-3 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                  />
                </div>

                <div className="pt-2 flex items-center justify-end gap-3 border-t border-navy/10">
                  <button
                    type="button"
                    onClick={() => setSelectedBatch(null)}
                    className="px-4 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/15"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60 flex items-center gap-2"
                  >
                    {submitting ? (
                      <span className="inline-block w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit for Manager Approval</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm">
              <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                <span>Batches Waiting for Manager Approval</span>
              </h2>

              {pendingApprovalBatches.length === 0 ? (
                <p className="text-xs text-navy/50 py-6 text-center font-medium">No batches currently waiting for manager completion approval.</p>
              ) : (
                <div className="space-y-3">
                  {pendingApprovalBatches.map((batch) => (
                    <div key={batch.id} className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold font-mono text-amber-900">{batch.batchNumber}</span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-200 text-amber-900 border border-amber-300">
                          Waiting for Completion Approval
                        </span>
                      </div>
                      <p className="text-xs font-extrabold text-navy">{batch.productId?.name || 'Chemical Product'}</p>
                      <p className="text-[11px] font-semibold text-navy/60">Estimated: {batch.plannedQuantity} Units</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section: Worker Manufacturing History */}
      <div className="bg-white rounded-3xl border border-navy/10 shadow-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
            <History className="w-4 h-4 text-glacier" />
            <span>Product Maker Work History</span>
          </h2>
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'ACTIVE', 'PENDING', 'COMPLETED'] as const).map((filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setHistoryFilter(filter)}
                className={`px-3 py-1.5 rounded-xl text-[10px] font-extrabold uppercase tracking-wider transition-colors ${
                  historyFilter === filter
                    ? 'bg-navy text-white'
                    : 'bg-workspace text-navy/60 hover:bg-glacier/20 border border-navy/10'
                }`}
              >
                {filter}
              </button>
            ))}
            <span className="text-xs font-extrabold text-navy/50 bg-workspace px-3 py-1 rounded-full ml-1">
              {historyBatches.length} Shown
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
                <th className="py-3.5 px-5">Batch Number</th>
                <th className="py-3.5 px-5">Product Name</th>
                <th className="py-3.5 px-5">Est. Qty (Manager)</th>
                <th className="py-3.5 px-5">Actual Completed Qty</th>
                <th className="py-3.5 px-5">Worked Hours</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5 font-mono">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10 text-xs font-semibold">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-navy/40 font-bold">Loading work history...</td>
                </tr>
              ) : historyBatches.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-navy/40 font-bold">No production history matches your search or filter.</td>
                </tr>
              ) : (
                historyBatches.map((batch) => (
                  <tr key={batch.id} className="hover:bg-glacier/5 transition-colors">
                    <td className="py-3.5 px-5 font-mono font-extrabold text-navy">{batch.batchNumber}</td>
                    <td className="py-3.5 px-5 font-bold text-navy">{batch.productId?.name || 'N/A'}</td>
                    <td className="py-3.5 px-5 font-bold text-navy/80">{batch.plannedQuantity}</td>
                    <td className="py-3.5 px-5 font-black text-navy">{batch.actualQuantity ?? '-'}</td>
                    <td className="py-3.5 px-5 font-mono text-navy/80">
                      {batch.workStartTime
                        ? `${formatDuration(getWorkSeconds(batch, now))} (break ${formatDuration(getBreakSeconds(batch, now))})`
                        : '-'}
                    </td>
                    <td className="py-3.5 px-5">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                        batch.status === 'COMPLETED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : batch.status === 'SUBMITTED_FOR_REVIEW'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-glacier/20 text-navy'
                      }`}>
                        {batch.status === 'SUBMITTED_FOR_REVIEW' ? 'Waiting Manager Approval' : batch.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 text-navy/60 font-mono text-[11px]">
                      {new Date(batch.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

