'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, PlayCircle, X } from 'lucide-react';
import { apiRequest } from '@/services/api';

export interface MakeProductionProduct {
  id: string;
  name: string;
  sku?: string;
}

interface MakeProductionModalProps {
  product: MakeProductionProduct;
  onClose: () => void;
  onStarted?: (message: string) => void;
}

const getEmployeeLocationId = (employee: any): string => {
  const location = employee?.locationId;
  if (!location) return '';
  if (typeof location === 'string') return location;
  return location.id || location._id || '';
};

export const MakeProductionModal: React.FC<MakeProductionModalProps> = ({ product, onClose, onStarted }) => {
  const [workers, setWorkers] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [boms, setBoms] = useState<any[]>([]);
  const [form, setForm] = useState({ targetQuantity: '100', assignedWorkerId: '', locationId: '', bomId: '' });
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadOptions = async () => {
      try {
        const [workerRes, locationRes, bomRes] = await Promise.all([
          apiRequest('/employees?category=PRODUCTION_WORKER&limit=500'),
          apiRequest('/locations'),
          apiRequest(`/boms?productId=${product.id}&limit=100`),
        ]);

        if (cancelled) return;

        const workerList = workerRes.data.employees || [];
        const locationList = locationRes.data.locations || [];
        const bomList = bomRes.data.boms || [];
        const preferredBom = bomList.find((b: any) => b.status === 'APPROVED') || bomList[0];

        setWorkers(workerList);
        setLocations(locationList);
        setBoms(bomList);
        setForm({
          targetQuantity: '100',
          assignedWorkerId: workerList[0]?.id || '',
          locationId: getEmployeeLocationId(workerList[0]) || locationList[0]?.id || '',
          bomId: preferredBom?.id || '',
        });
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'Failed to load production options');
      } finally {
        if (!cancelled) setLoadingOptions(false);
      }
    };

    loadOptions();
    return () => {
      cancelled = true;
    };
  }, [product.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.bomId) {
      setError('This product has no Bill of Materials yet. Create a BOM for it first.');
      return;
    }
    if (!form.locationId) {
      setError('No production location found for the selected employee.');
      return;
    }

    setSaving(true);
    setError('');
    const workerName = workers.find((w) => w.id === form.assignedWorkerId)?.fullName;

    try {
      // 1. Production plan with the assigned employee
      const planRes = await apiRequest('/production/plans', {
        method: 'POST',
        body: JSON.stringify({
          locationId: form.locationId,
          productId: product.id,
          bomId: form.bomId,
          targetQuantity: form.targetQuantity,
          assignedWorkerId: form.assignedWorkerId || undefined,
        }),
      });
      const planId = planRes.data?.id || planRes.data?._id;

      // 2. Schedule: creates the production order + execution batch
      const orderRes = await apiRequest(`/production/plans/${planId}/convert-order`, {
        method: 'POST',
        body: JSON.stringify({}),
      });

      // 3. Start the batch so the employee can work on it immediately
      const batch = orderRes.data?.batch;
      const batchId = batch?.id || batch?._id;
      if (batchId) {
        await apiRequest(`/execution/batches/${batchId}/start`, { method: 'POST' });
      }

      onStarted?.(
        `Production started for ${product.name} (${form.targetQuantity} units)${workerName ? ` - assigned to ${workerName}` : ''}. The employee can now submit the output from their workspace.`
      );
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to start production');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-md w-full p-5 sm:p-8 border border-navy/10 relative max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-navy/10 mb-4 sm:mb-6">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-navy">Make Production</h2>
            <p className="text-[11px] text-navy/50 font-medium">{product.name}{product.sku ? ` · ${product.sku}` : ''}</p>
          </div>
          <button onClick={onClose} className="text-navy/40 hover:text-navy p-1 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Assigned Employee *</label>
            <select
              required
              value={form.assignedWorkerId}
              onChange={(e) => {
                const workerId = e.target.value;
                const worker = workers.find((w) => w.id === workerId);
                setForm((prev) => ({
                  ...prev,
                  assignedWorkerId: workerId,
                  locationId: getEmployeeLocationId(worker) || prev.locationId,
                }));
              }}
              className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
            >
              <option value="">Select Employee</option>
              {workers.map((w) => (
                <option key={w.id} value={w.id}>{w.fullName} ({w.employeeId})</option>
              ))}
            </select>
            {!loadingOptions && workers.length === 0 && (
              <p className="text-[10px] font-bold text-amber-700 mt-1">No Production Workers found. Add one in Employees first.</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Estimated Target Quantity *</label>
            <input
              type="number"
              required
              min="1"
              step="any"
              value={form.targetQuantity}
              onChange={(e) => setForm({ ...form, targetQuantity: e.target.value })}
              className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
            />
          </div>

          <div>
            <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">BOM Recipe *</label>
            {boms.length === 0 ? (
              <p className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-800">
                No Bill of Materials found for this product. <Link href="/boms/add" className="underline">Create a BOM</Link> first.
              </p>
            ) : (
              <select
                required
                value={form.bomId}
                onChange={(e) => setForm({ ...form, bomId: e.target.value })}
                className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              >
                {boms.map((b) => (
                  <option key={b.id} value={b.id}>{b.bomName} (v{b.versionNumber}) - {b.status}</option>
                ))}
              </select>
            )}
          </div>

          <div className="p-3 rounded-xl bg-workspace border border-navy/10 text-[11px] font-semibold text-navy/70">
            Production at: <strong className="text-navy">{locations.find((l) => l.id === form.locationId)?.name || 'Not set'}</strong>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || loadingOptions || boms.length === 0 || workers.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60 disabled:opacity-50"
            >
              <PlayCircle className="w-4 h-4" />
              {saving ? 'Starting...' : 'Start Production'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
