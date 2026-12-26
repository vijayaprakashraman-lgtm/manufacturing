'use client';

import React, { useState, useEffect } from 'react';
import { CheckSquare, Plus, Search, CheckCircle2, X } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function GoodsReceiptsPage() {
  const [purchases, setPurchases] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPO, setSelectedPO] = useState<any>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [receiptData, setReceiptData] = useState({
    receivedQuantity: '100',
    acceptedQuantity: '100',
    rejectedQuantity: '0',
    rejectionReason: '',
    batchNumber: 'LOT-2024-001',
    notes: '',
  });

  const fetchPurchases = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/purchases');
      setPurchases(res.data.purchases || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch purchase orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPurchases();
  }, []);

  const handleOpenReceive = (po: any) => {
    setSelectedPO(po);
    const item = po.items[0];
    setReceiptData({
      receivedQuantity: String(item?.orderedQuantity || 100),
      acceptedQuantity: String(item?.orderedQuantity || 100),
      rejectedQuantity: '0',
      rejectionReason: '',
      batchNumber: 'LOT-2024-001',
      notes: '',
    });
    setIsModalOpen(true);
  };

  const handleReceiveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const item = selectedPO.items[0];
      await apiRequest('/purchases/goods-receipts', {
        method: 'POST',
        body: JSON.stringify({
          purchaseId: selectedPO.id,
          locationId: selectedPO.locationId,
          notes: receiptData.notes,
          items: [
            {
              purchaseItemId: item.id,
              rawMaterialId: item.rawMaterialId,
              orderedQuantity: item.orderedQuantity,
              receivedQuantity: parseFloat(receiptData.receivedQuantity),
              acceptedQuantity: parseFloat(receiptData.acceptedQuantity),
              rejectedQuantity: parseFloat(receiptData.rejectedQuantity),
              rejectionReason: receiptData.rejectionReason,
              batchNumber: receiptData.batchNumber,
            },
          ],
        }),
      });
      setSuccessMsg('Goods receipt recorded and confirmed successfully.');
      setIsModalOpen(false);
      fetchPurchases();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to record goods receipt');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-navy/10 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <CheckSquare className="w-3.5 h-3.5 text-navy" />
            <span>Goods Receipt Inspection & Inspection</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Goods Receipts (GRN)</h1>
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

      {/* Eligible Purchase Orders Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        <div className="p-6 border-b border-navy/10">
          <h2 className="font-extrabold text-base text-navy">Eligible Purchase Orders for Receiving</h2>
        </div>
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">PO Number</th>
              <th className="py-4 px-6">Supplier</th>
              <th className="py-4 px-6">Location</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">Loading purchase orders...</td></tr>
            ) : purchases.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">No purchase orders available for receiving.</td></tr>
            ) : (
              purchases.map((po) => (
                <tr key={po.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6 font-extrabold text-navy font-mono">{po.purchaseNumber}</td>
                  <td className="py-4 px-6 font-bold text-navy">{po.supplier?.name}</td>
                  <td className="py-4 px-6 text-navy/80">{po.location?.name}</td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-glacier/20 text-navy">
                      {po.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => handleOpenReceive(po)}
                      className="px-4 py-2 bg-lemon hover:bg-lemon-hover text-navy border border-lemon/60 font-extrabold rounded-lg text-xs shadow-md transition-all"
                    >
                      Receive Materials
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Receive Modal */}
      {isModalOpen && selectedPO && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-navy/10">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-navy">Record Goods Receipt - {selectedPO.purchaseNumber}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-navy/40 hover:text-navy"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleReceiveSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-extrabold text-navy uppercase tracking-wider mb-1">Received Qty</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={receiptData.receivedQuantity}
                    onChange={(e) => setReceiptData({ ...receiptData, receivedQuantity: e.target.value })}
                    className="w-full px-3 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-navy uppercase tracking-wider mb-1">Accepted Qty</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={receiptData.acceptedQuantity}
                    onChange={(e) => setReceiptData({ ...receiptData, acceptedQuantity: e.target.value })}
                    className="w-full px-3 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-extrabold text-navy uppercase tracking-wider mb-1">Rejected Qty</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={receiptData.rejectedQuantity}
                    onChange={(e) => setReceiptData({ ...receiptData, rejectedQuantity: e.target.value })}
                    className="w-full px-3 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Batch / Lot Number</label>
                <input
                  type="text"
                  value={receiptData.batchNumber}
                  onChange={(e) => setReceiptData({ ...receiptData, batchNumber: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-mono font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Inspection Notes / Rejection Reason</label>
                <textarea
                  rows={2}
                  value={receiptData.notes}
                  onChange={(e) => setReceiptData({ ...receiptData, notes: e.target.value })}
                  placeholder="All items verified and inspected..."
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Confirm Goods Receipt</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

