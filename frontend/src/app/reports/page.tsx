'use client';

import React, { useState, useEffect } from 'react';
import { BarChart3, Download, FileText, Factory, Warehouse, ShoppingCart, CheckCircle, Compass } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function ReportsCenterPage() {
  const [activeTab, setActiveTab] = useState<'manufacturing' | 'inventory' | 'sales'>('manufacturing');
  const [manufacturingData, setManufacturingData] = useState<any[]>([]);
  const [inventoryData, setInventoryData] = useState<any[]>([]);
  const [salesData, setSalesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const [mRes, iRes, sRes] = await Promise.all([
        apiRequest('/reports/manufacturing'),
        apiRequest('/reports/inventory'),
        apiRequest('/reports/sales'),
      ]);

      setManufacturingData(mRes.data.productionBatches || []);
      setInventoryData(iRes.data.inventoryBalances || []);
      setSalesData(sRes.data.invoices || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch analytics reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, []);

  const handleExportCSV = () => {
    const lines: string[] = [];

    if (activeTab === 'manufacturing') {
      lines.push('Batch Number,Product,Location,Planned Qty,Actual Qty,Status');
      manufacturingData.forEach((row) => {
        lines.push(`"${row.batchNumber || ''}","${row.product?.name || ''}","${row.location?.name || ''}",${row.plannedQuantity || 0},${row.actualQuantity || 0},"${row.status || ''}"`);
      });
    } else if (activeTab === 'inventory') {
      lines.push('Location,Item Type,Item,Available Qty');
      inventoryData.forEach((row) => {
        lines.push(`"${row.location?.name || ''}","${row.itemType || ''}","${row.itemName || row.itemId || ''}",${row.availableQuantity || 0}`);
      });
    } else {
      lines.push('Invoice Number,Customer,Location,Grand Total,Outstanding,Status');
      salesData.forEach((row) => {
        lines.push(`"${row.invoiceNumber || ''}","${row.customer?.customerName || ''}","${row.location?.name || ''}",${row.grandTotal || 0},${row.outstandingAmount || 0},"${row.status || ''}"`);
      });
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `villzone_${activeTab}_report.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <BarChart3 className="w-3.5 h-3.5 text-navy" />
            <span>Enterprise Analytics & Intelligence</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Reports Center</h1>
        </div>
        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
          {errorMsg}
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-navy/10 w-fit">
        <button
          onClick={() => setActiveTab('manufacturing')}
          className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
            activeTab === 'manufacturing' ? 'bg-glacier text-navy shadow-sm' : 'text-navy/70 hover:bg-workspace'
          }`}
        >
          Manufacturing Summary
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
            activeTab === 'inventory' ? 'bg-glacier text-navy shadow-sm' : 'text-navy/70 hover:bg-workspace'
          }`}
        >
          Inventory Stock Ledger
        </button>
        <button
          onClick={() => setActiveTab('sales')}
          className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
            activeTab === 'sales' ? 'bg-glacier text-navy shadow-sm' : 'text-navy/70 hover:bg-workspace'
          }`}
        >
          Sales & Financials
        </button>
      </div>

      {/* Table Content */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        {activeTab === 'manufacturing' && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
                <th className="py-4 px-6">Batch Number</th>
                <th className="py-4 px-6">Product</th>
                <th className="py-4 px-6">Location</th>
                <th className="py-4 px-6">Planned Qty</th>
                <th className="py-4 px-6">Actual Qty</th>
                <th className="py-4 px-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10 text-xs font-medium">
              {loading ? (
                <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">Loading manufacturing report...</td></tr>
              ) : manufacturingData.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">No manufacturing records found.</td></tr>
              ) : (
                manufacturingData.map((b) => (
                  <tr key={b.id} className="hover:bg-glacier/5 transition-colors">
                    <td className="py-4 px-6 font-extrabold text-navy font-mono">{b.batchNumber}</td>
                    <td className="py-4 px-6 font-bold text-navy">{b.product?.name}</td>
                    <td className="py-4 px-6 text-navy/80">{b.location?.name}</td>
                    <td className="py-4 px-6 font-extrabold text-glacier">{b.plannedQuantity}</td>
                    <td className="py-4 px-6 font-extrabold text-emerald-700">{b.actualQuantity}</td>
                    <td className="py-4 px-6 text-right">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-glacier/20 text-navy">{b.status}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'inventory' && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
                <th className="py-4 px-6">Location</th>
                <th className="py-4 px-6">Item Type</th>
                <th className="py-4 px-6">Item</th>
                <th className="py-4 px-6 text-right">Available Quantity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10 text-xs font-medium">
              {loading ? (
                <tr><td colSpan={4} className="py-8 text-center text-navy/40 font-semibold">Loading inventory report...</td></tr>
              ) : inventoryData.length === 0 ? (
                <tr><td colSpan={4} className="py-8 text-center text-navy/40 font-semibold">No inventory balances found.</td></tr>
              ) : (
                inventoryData.map((inv) => (
                  <tr key={inv.id} className="hover:bg-glacier/5 transition-colors">
                    <td className="py-4 px-6 font-bold text-navy">{inv.location?.name}</td>
                    <td className="py-4 px-6">
                      <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-glacier/20 text-navy">{inv.itemType}</span>
                    </td>
                    <td className="py-4 px-6 font-mono text-navy/60">{inv.itemName || inv.itemId}</td>
                    <td className="py-4 px-6 text-right font-extrabold text-glacier">{inv.availableQuantity}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}

        {activeTab === 'sales' && (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
                <th className="py-4 px-6">Invoice Number</th>
                <th className="py-4 px-6">Customer</th>
                <th className="py-4 px-6">Location</th>
                <th className="py-4 px-6">Grand Total</th>
                <th className="py-4 px-6">Outstanding</th>
                <th className="py-4 px-6 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10 text-xs font-medium">
              {loading ? (
                <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">Loading sales report...</td></tr>
              ) : salesData.length === 0 ? (
                <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">No sales invoices found.</td></tr>
              ) : (
                salesData.map((inv) => (
                  <tr key={inv.id} className="hover:bg-glacier/5 transition-colors">
                    <td className="py-4 px-6 font-extrabold text-navy font-mono">{inv.invoiceNumber}</td>
                    <td className="py-4 px-6 font-bold text-navy">{inv.customer?.customerName}</td>
                    <td className="py-4 px-6 text-navy/80">{inv.location?.name}</td>
                    <td className="py-4 px-6 font-extrabold text-glacier">₹{inv.grandTotal}</td>
                    <td className="py-4 px-6 font-bold text-red-700">₹{inv.outstandingAmount}</td>
                    <td className="py-4 px-6 text-right">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">{inv.status}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

