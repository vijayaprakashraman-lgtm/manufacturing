'use client';

import React, { useState, useEffect } from 'react';
import { FileText, Plus, Search, CheckCircle2, X, Send } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function SalesInvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [sendingInvoice, setSendingInvoice] = useState<any | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    locationId: '',
    customerId: '',
    productId: '',
    quantity: '50',
    unitPrice: '120',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [iRes, cRes, lRes, pRes] = await Promise.all([
        apiRequest('/sales/invoices'),
        apiRequest('/sales/customers'),
        apiRequest('/locations'),
        apiRequest('/products?limit=500'),
      ]);

      setInvoices(iRes.data.invoices || []);
      setCustomers(cRes.data.customers || []);
      setLocations(lRes.data.locations || []);
      setProducts(pRes.data.products || []);

      if (lRes.data.locations?.length > 0) setFormData(prev => ({ ...prev, locationId: lRes.data.locations[0].id }));
      if (cRes.data.customers?.length > 0) setFormData(prev => ({ ...prev, customerId: cRes.data.customers[0].id }));
      if (pRes.data.products?.length > 0) setFormData(prev => ({ ...prev, productId: pRes.data.products[0].id }));
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch sales invoices');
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
      await apiRequest('/sales/invoices', {
        method: 'POST',
        body: JSON.stringify({
          locationId: formData.locationId,
          customerId: formData.customerId,
          items: [{ productId: formData.productId, quantity: formData.quantity, unitPrice: formData.unitPrice }],
        }),
      });
      setSuccessMsg('Sales invoice issued and inventory deducted successfully.');
      setIsModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create invoice');
    }
  };

  const buildInvoiceMessage = (inv: any) => {
    const lines = [
      `Invoice ${inv.invoiceNumber}`,
      `Customer: ${inv.customer?.customerName || '-'}`,
      `Date: ${new Date(inv.invoiceDate || inv.createdAt || Date.now()).toLocaleDateString()}`,
      `Grand Total: ₹${Number(inv.grandTotal || 0).toFixed(2)}`,
      `Outstanding: ₹${Number(inv.outstandingAmount || 0).toFixed(2)}`,
    ];
    if (inv.items?.length) {
      lines.push('', 'Items:');
      inv.items.forEach((item: any) => {
        lines.push(`- ${item.productId?.name || 'Item'} x ${item.quantity} @ ₹${item.unitPrice}`);
      });
    }
    return lines.join('\n');
  };

  const sendInvoiceEmail = (inv: any) => {
    const to = inv.customer?.email || '';
    const subject = encodeURIComponent(`Invoice ${inv.invoiceNumber}`);
    const body = encodeURIComponent(buildInvoiceMessage(inv));
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
  };

  const sendInvoiceWhatsApp = (inv: any) => {
    const digits = String(inv.customer?.mobileNumber || '').replace(/\D/g, '');
    const phone = digits.length === 10 ? `91${digits}` : digits;
    const text = encodeURIComponent(buildInvoiceMessage(inv));
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  const printInvoice = (inv: any) => {
    const win = window.open('', '_blank', 'width=820,height=640');
    if (!win) return;

    const escapeHtml = (value: any) =>
      String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] as string));

    const rows = (inv.items || [])
      .map(
        (item: any) => `<tr>
          <td>${escapeHtml(item.productId?.name || 'Item')}</td>
          <td style="text-align:right">${escapeHtml(item.quantity)}</td>
          <td style="text-align:right">₹${Number(item.unitPrice || 0).toFixed(2)}</td>
          <td style="text-align:right">₹${Number(item.subTotal || (item.quantity || 0) * (item.unitPrice || 0)).toFixed(2)}</td>
        </tr>`
      )
      .join('');

    win.document.write(`<!doctype html><html><head><title>${escapeHtml(inv.invoiceNumber)}</title>
      <style>
        body { font-family: system-ui, Arial, sans-serif; padding: 32px; color: #0C1B48; }
        h1 { font-size: 20px; margin: 0 0 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; }
        th, td { border-bottom: 1px solid #ddd; padding: 8px; font-size: 12px; text-align: left; }
        .totals { margin-top: 16px; font-size: 13px; max-width: 320px; margin-left: auto; }
        .totals div { display: flex; justify-content: space-between; padding: 4px 0; }
      </style></head><body>
      <h1>Villzone Manufacturing ERP</h1>
      <p style="font-size:12px;line-height:1.6">
        Invoice: <strong>${escapeHtml(inv.invoiceNumber)}</strong><br/>
        Customer: ${escapeHtml(inv.customer?.customerName || '-')}<br/>
        Location: ${escapeHtml(inv.location?.name || '-')}<br/>
        Date: ${escapeHtml(new Date(inv.invoiceDate || inv.createdAt || Date.now()).toLocaleDateString())}
      </p>
      <table>
        <thead><tr>
          <th>Item</th><th style="text-align:right">Qty</th><th style="text-align:right">Rate</th><th style="text-align:right">Amount</th>
        </tr></thead>
        <tbody>${rows}</tbody>
      </table>
      <div class="totals">
        <div><span>Subtotal</span><span>₹${Number(inv.subTotal || 0).toFixed(2)}</span></div>
        <div><span>Tax (18%)</span><span>₹${Number(inv.taxTotal || 0).toFixed(2)}</span></div>
        <div><strong>Grand Total</strong><strong>₹${Number(inv.grandTotal || 0).toFixed(2)}</strong></div>
        <div><span>Outstanding</span><span>₹${Number(inv.outstandingAmount || 0).toFixed(2)}</span></div>
      </div>
      </body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <FileText className="w-3.5 h-3.5 text-navy" />
            <span>Billing & Revenue Management</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Sales Invoices</h1>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
        >
          <Plus className="w-4 h-4" />
          <span>Issue New Invoice</span>
        </button>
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

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Invoice Number</th>
              <th className="py-4 px-6">Customer</th>
              <th className="py-4 px-6">Location</th>
              <th className="py-4 px-6">Grand Total</th>
              <th className="py-4 px-6">Outstanding</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={7} className="py-8 text-center text-navy/40 font-semibold">Loading invoices...</td></tr>
            ) : invoices.length === 0 ? (
              <tr><td colSpan={7} className="py-8 text-center text-navy/40 font-semibold">No sales invoices issued yet.</td></tr>
            ) : (
              invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6 font-extrabold text-navy font-mono">{inv.invoiceNumber}</td>
                  <td className="py-4 px-6 font-bold text-navy">{inv.customer?.customerName}</td>
                  <td className="py-4 px-6 text-navy/80">{inv.location?.name}</td>
                  <td className="py-4 px-6 font-extrabold text-glacier">₹{inv.grandTotal}</td>
                  <td className="py-4 px-6 font-bold text-red-700">₹{inv.outstandingAmount}</td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-glacier/20 text-navy">{inv.status}</span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => setSendingInvoice(inv)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-glacier/15 text-navy hover:bg-glacier rounded-lg text-[11px] font-bold transition-colors border border-glacier/30"
                    >
                      <Send className="w-3.5 h-3.5" /> Send
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Send Invoice Modal */}
      {sendingInvoice && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border border-navy/10">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-5">
              <div>
                <h2 className="text-lg font-extrabold text-navy">Send Invoice</h2>
                <p className="text-xs text-navy/60 font-medium">
                  {sendingInvoice.invoiceNumber} · {sendingInvoice.customer?.customerName || 'Customer'}
                </p>
              </div>
              <button onClick={() => setSendingInvoice(null)} className="text-navy/40 hover:text-navy">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-workspace border border-navy/10 text-xs space-y-1.5 mb-5 font-medium">
              <p className="flex justify-between"><span className="text-navy/60">Grand Total</span><strong className="text-navy">₹{Number(sendingInvoice.grandTotal || 0).toFixed(2)}</strong></p>
              <p className="flex justify-between"><span className="text-navy/60">Outstanding</span><strong className="text-red-700">₹{Number(sendingInvoice.outstandingAmount || 0).toFixed(2)}</strong></p>
              <p className="flex justify-between"><span className="text-navy/60">Email</span><strong className="text-navy truncate max-w-[200px]">{sendingInvoice.customer?.email || 'Not available'}</strong></p>
              <p className="flex justify-between"><span className="text-navy/60">Mobile</span><strong className="text-navy font-mono">{sendingInvoice.customer?.mobileNumber || 'Not available'}</strong></p>
            </div>

            <div className="space-y-2">
              <button
                onClick={() => sendInvoiceEmail(sendingInvoice)}
                disabled={!sendingInvoice.customer?.email}
                className="w-full py-2.5 bg-glacier/15 hover:bg-glacier text-navy font-extrabold text-xs rounded-xl border border-glacier/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Email Invoice
              </button>
              <button
                onClick={() => sendInvoiceWhatsApp(sendingInvoice)}
                disabled={!sendingInvoice.customer?.mobileNumber}
                className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-extrabold text-xs rounded-xl border border-emerald-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                WhatsApp Invoice
              </button>
              <button
                onClick={() => printInvoice(sendingInvoice)}
                className="w-full py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl border border-lemon/60 transition-colors"
              >
                Print / Save as PDF
              </button>
            </div>

            <p className="text-[10px] font-medium text-navy/40 mt-4 text-center">
              Email opens your mail app · WhatsApp opens a pre-filled chat
            </p>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-navy/10">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-navy">Issue Sales Invoice</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-navy/40 hover:text-navy"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Sales Location</label>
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
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Customer</label>
                <select
                  required
                  value={formData.customerId}
                  onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.customerName} ({c.customerCode})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Product</label>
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

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Quantity</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Unit Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.unitPrice}
                    onChange={(e) => setFormData({ ...formData, unitPrice: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Issue Invoice & Deduct Stock</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

