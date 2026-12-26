'use client';

import React, { useState, useEffect } from 'react';
import { Warehouse, ArrowRightLeft, Pencil, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '@/services/api';
import TransfersPage from '@/app/inventory/transfers/page';

export function InventoryScreen() {
  const [summary, setSummary] = useState<any>(null);
  const [balances, setBalances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Stock adjustment
  const [editingBalance, setEditingBalance] = useState<any | null>(null);
  const [editForm, setEditForm] = useState({ availableQuantity: '0', reason: '' });
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState('');
  const [isTransfersOpen, setIsTransfersOpen] = useState(false);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const [sumRes, balRes] = await Promise.all([
        apiRequest('/inventory/summary'),
        apiRequest('/inventory?limit=500'),
      ]);

      setSummary(sumRes.data);
      setBalances(balRes.data.balances || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch inventory data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const openEdit = (balance: any) => {
    setEditingBalance(balance);
    setEditForm({ availableQuantity: String(balance.availableQuantity ?? 0), reason: '' });
    setModalError('');
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBalance) return;

    setSaving(true);
    setModalError('');
    try {
      await apiRequest(`/inventory/balances/${editingBalance.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          availableQuantity: editForm.availableQuantity,
          reason: editForm.reason,
        }),
      });
      setSuccessMsg(`Stock for ${editingBalance.itemName || editingBalance.itemId} adjusted successfully.`);
      setEditingBalance(null);
      fetchInventory();
      setTimeout(() => setSuccessMsg(''), 5000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to adjust stock');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <Warehouse className="w-3.5 h-3.5 text-navy" />
            <span>Multi-Location Stock Control</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Inventory & Stock Management</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsTransfersOpen(true)}
            className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
          >
            <ArrowRightLeft className="w-4 h-4" />
            <span>Stock Transfers</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Summary Metrics */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
            <p className="text-xs text-navy/60 font-bold uppercase tracking-wider">Total Stock Items</p>
            <h3 className="text-2xl font-extrabold text-navy mt-1">{summary.totalItems}</h3>
            <p className="text-xs text-navy/50 mt-2 font-medium">Active inventory records</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
            <p className="text-xs text-navy/60 font-bold uppercase tracking-wider">Raw Materials</p>
            <h3 className="text-2xl font-extrabold text-navy mt-1">{summary.rawMaterialsCount}</h3>
            <p className="text-xs text-navy/50 mt-2 font-medium">Ingredients & packaging stock</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
            <p className="text-xs text-navy/60 font-bold uppercase tracking-wider">Low Stock Alerts</p>
            <h3 className="text-2xl font-extrabold text-amber-700 mt-1">{summary.lowStockCount}</h3>
            <p className="text-xs text-navy/50 mt-2 font-medium">Items below reorder threshold</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
            <p className="text-xs text-navy/60 font-bold uppercase tracking-wider">Estimated Valuation</p>
            <h3 className="text-2xl font-extrabold text-emerald-700 mt-1">₹{Number(summary.totalValuation || 0).toLocaleString()}</h3>
            <p className="text-xs text-navy/50 mt-2 font-medium">Aggregated warehouse value</p>
          </div>
        </div>
      )}

      {/* Balances Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        <div className="p-6 border-b border-navy/10">
          <h2 className="font-extrabold text-base text-navy">Location-Wise Stock Balances</h2>
        </div>
        <table className="w-full text-left border-collapse min-w-[820px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Location</th>
              <th className="py-4 px-6">Item</th>
              <th className="py-4 px-6">Available Qty</th>
              <th className="py-4 px-6">Reserved Qty</th>
              <th className="py-4 px-6">Unit</th>
              <th className="py-4 px-6">Last Movement</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={7} className="py-8 text-center text-navy/40 font-semibold">Loading stock balances...</td></tr>
            ) : balances.length === 0 ? (
              <tr><td colSpan={7} className="py-8 text-center text-navy/40 font-semibold">No inventory balances recorded yet. (Complete a Goods Receipt to populate stock).</td></tr>
            ) : (
              balances.map((b) => (
                <tr key={b.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6 font-bold text-navy">{b.location?.name || 'Unknown'}</td>
                  <td className="py-4 px-6">
                    <p className="font-bold text-navy">{b.itemName || b.itemId}</p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-glacier/20 text-navy">
                      {b.itemType}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-extrabold text-emerald-700 text-sm">{b.availableQuantity}</td>
                  <td className="py-4 px-6 text-navy/70">{b.reservedQuantity}</td>
                  <td className="py-4 px-6 text-navy/70">{b.unit?.symbol || 'units'}</td>
                  <td className="py-4 px-6 text-navy/50">{b.lastMovementDate ? new Date(b.lastMovementDate).toLocaleDateString() : '-'}</td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => openEdit(b)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-lemon/40 hover:bg-lemon text-navy rounded-lg text-[11px] font-extrabold border border-lemon/60 transition-colors"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Adjust Stock Modal */}
      {editingBalance && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 border border-navy/10 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-navy/10 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-navy">Adjust Stock</h3>
                <p className="text-xs text-navy/60 font-medium">{editingBalance.location?.name || 'Location'}</p>
              </div>
              <button onClick={() => setEditingBalance(null)} className="p-1 text-navy/40 hover:text-navy">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-workspace border border-navy/10 text-[11px] font-semibold text-navy/70 space-y-1 mb-4">
              <p>Item: <strong className="text-navy">{editingBalance.itemName || editingBalance.itemId}</strong></p>
              <p>Type: <strong className="text-navy">{editingBalance.itemType}</strong></p>
              <p>Current Qty: <strong className="text-navy">{editingBalance.availableQuantity} {editingBalance.unit?.symbol || ''}</strong></p>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSaveAdjustment} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">New Available Quantity *</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="any"
                  value={editForm.availableQuantity}
                  onChange={(e) => setEditForm({ ...editForm, availableQuantity: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Reason *</label>
                <textarea
                  required
                  rows={3}
                  value={editForm.reason}
                  onChange={(e) => setEditForm({ ...editForm, reason: e.target.value })}
                  placeholder="e.g. Physical stock count correction, damaged goods, opening stock"
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <p className="text-[10px] font-medium text-navy/40">
                The change is recorded in the stock ledger as an adjustment (in or out).
              </p>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-navy/10">
                <button
                  type="button"
                  onClick={() => setEditingBalance(null)}
                  className="px-4 py-2.5 rounded-xl bg-workspace text-navy font-extrabold text-xs hover:bg-navy/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2.5 rounded-xl bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs shadow-md border border-lemon/60 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Transfers popup */}
      {isTransfersOpen && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-3 sm:p-6">
            <div className="bg-workspace rounded-3xl max-w-6xl w-full p-4 sm:p-6 border border-navy/10 relative">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base sm:text-lg font-extrabold text-navy">Stock Transfers</h2>
                <button onClick={() => setIsTransfersOpen(false)} className="text-navy/40 hover:text-navy p-1 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <TransfersPage />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
