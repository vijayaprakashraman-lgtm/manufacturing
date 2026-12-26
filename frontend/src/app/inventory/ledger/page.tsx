'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText, ArrowLeft, Search } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function InventoryLedgerPage() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchLedger = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/inventory/ledger');
      setTransactions(res.data.transactions || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch stock ledger');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLedger();
  }, []);

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <Link href="/inventory" className="flex items-center gap-2 text-xs font-bold text-glacier hover:underline">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Inventory Dashboard</span>
      </Link>

      <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <FileText className="w-3.5 h-3.5 text-navy" />
            <span>Immutable Audit Trail</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Stock Ledger Transactions</h1>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Tx Number / Date</th>
              <th className="py-4 px-6">Location</th>
              <th className="py-4 px-6">Transaction Type</th>
              <th className="py-4 px-6">Quantity</th>
              <th className="py-4 px-6">Created By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">Loading stock ledger...</td></tr>
            ) : transactions.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">No stock transactions recorded yet.</td></tr>
            ) : (
              transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6">
                    <p className="font-extrabold text-navy font-mono">{tx.transactionNumber}</p>
                    <p className="text-[11px] text-navy/40">{new Date(tx.createdAt).toLocaleString()}</p>
                  </td>
                  <td className="py-4 px-6 font-bold text-navy">{tx.location?.name}</td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-glacier/20 text-navy">
                      {tx.transactionType}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-extrabold text-navy text-sm">{tx.quantity} {tx.unit?.symbol || ''}</td>
                  <td className="py-4 px-6 text-navy/70">{tx.createdBy?.fullName || 'System'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

