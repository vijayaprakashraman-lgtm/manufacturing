'use client';

import React, { useState, useEffect } from 'react';
import { CreditCard, Plus, Search, CheckCircle2, X } from 'lucide-react';
import { apiRequest } from '@/services/api';

interface PaymentsPageProps {
  initialCustomerId?: string;
}

export function PaymentsScreen({ initialCustomerId }: PaymentsPageProps) {
  const [payments, setPayments] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isAdvance, setIsAdvance] = useState(false);
  const [filters, setFilters] = useState({ search: '', customerId: '', method: '', status: '' });

  const [formData, setFormData] = useState({
    customerId: '',
    invoiceId: '',
    amount: '10000',
    paymentMethod: 'UPI',
    referenceNumber: 'UPI-REF-987654321',
  });

  // The phone number is the customer key: duplicate customer records that
  // share a phone are treated as the same customer.
  const phoneOf = (customer: any) => String(customer?.mobileNumber || '').replace(/\D/g, '').slice(-10);
  const selectedPhone = phoneOf(customers.find((c) => c.id === formData.customerId));

  const relatedCustomerIds = new Set(
    customers
      .filter((c) => (selectedPhone ? phoneOf(c) === selectedPhone : c.id === formData.customerId))
      .map((c) => c.id)
  );

  // One dropdown entry per real customer (first record of each phone).
  const customerOptions = customers.filter((customer, index, list) => {
    const phone = phoneOf(customer);
    if (!phone) return true;
    return list.findIndex((other) => phoneOf(other) === phone) === index;
  });

  const customerInvoices = invoices.filter((inv) => {
    const invCustomerId = inv.customer?.id || inv.customer?._id || inv.customerId;
    return relatedCustomerIds.has(invCustomerId) && Number(inv.outstandingAmount) > 0;
  });

  const selectedInvoice = customerInvoices.find((inv) => inv.id === formData.invoiceId);
  const totalOutstanding = customerInvoices.reduce((sum, inv) => sum + Number(inv.outstandingAmount || 0), 0);
  // Balance available to collect: the selected invoice, or the customer's total.
  const availableToCollect = selectedInvoice ? Number(selectedInvoice.outstandingAmount || 0) : totalOutstanding;
  const enteredAmount = parseFloat(formData.amount) || 0;
  const remainingAfterPayment = Math.max(0, availableToCollect - enteredAmount);
  const exceedsAvailable = !isAdvance && enteredAmount > availableToCollect;

  // Default to an outstanding invoice and its available balance whenever the
  // customer or the invoice data changes (e.g. after a payment is saved).
  useEffect(() => {
    const invoicesForCustomer = invoices.filter((inv) => {
      const invCustomerId = inv.customer?.id || inv.customer?._id || inv.customerId;
      return relatedCustomerIds.has(invCustomerId) && Number(inv.outstandingAmount) > 0;
    });

    setFormData((prev) => {
      const invoice = invoicesForCustomer.find((inv) => inv.id === prev.invoiceId) || invoicesForCustomer[0];
      const available = invoice ? Number(invoice.outstandingAmount || 0) : 0;
      return {
        ...prev,
        invoiceId: invoice?.id || '',
        amount: available > 0 ? String(available) : '',
      };
    });
  }, [formData.customerId, invoices]);

  const filteredPayments = payments.filter((payment) => {
    const query = filters.search.trim().toLowerCase();
    const matchesSearch =
      !query ||
      [
        payment.paymentNumber,
        payment.customer?.customerName,
        payment.invoice?.invoiceNumber,
        payment.referenceNumber,
        payment.paymentMethod,
        payment.status,
      ].some((value) => String(value || '').toLowerCase().includes(query));

    const customerId = payment.customer?.id || payment.customer?._id || payment.customerId;
    const matchesCustomer = !filters.customerId || customerId === filters.customerId;
    const matchesMethod = !filters.method || payment.paymentMethod === filters.method;
    const matchesStatus = !filters.status || payment.status === filters.status;

    return matchesSearch && matchesCustomer && matchesMethod && matchesStatus;
  });

  const paymentMethods = Array.from(new Set(payments.map((payment) => payment.paymentMethod).filter(Boolean)));
  const paymentStatuses = Array.from(new Set(payments.map((payment) => payment.status).filter(Boolean)));
  const hasActiveFilters = Boolean(filters.search || filters.customerId || filters.method || filters.status);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [pRes, cRes, iRes] = await Promise.all([
        apiRequest('/sales/payments'),
        apiRequest('/sales/customers'),
        apiRequest('/sales/invoices'),
      ]);

      setPayments(pRes.data.payments || []);
      setCustomers(cRes.data.customers || []);
      setInvoices(iRes.data.invoices || []);
      if (cRes.data.customers?.length > 0) {
        setFormData(prev => ({ ...prev, customerId: initialCustomerId || cRes.data.customers[0].id }));
      }
      if (initialCustomerId) setIsModalOpen(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setErrorMsg('');

    if (!isAdvance && availableToCollect <= 0) {
      setErrorMsg('No outstanding balance to collect for this customer.');
      return;
    }
    if (enteredAmount <= 0) {
      setErrorMsg('Enter the amount received.');
      return;
    }
    if (exceedsAvailable) {
      setErrorMsg(`Amount cannot exceed the available balance (₹${availableToCollect}).`);
      return;
    }

    try {
      setSaving(true);
      await apiRequest('/sales/payments', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          // Attribute an invoice payment to the invoice's own customer record
          // (duplicate records can share a phone number).
          customerId:
            !isAdvance && selectedInvoice
              ? (selectedInvoice.customer?.id || selectedInvoice.customer?._id || selectedInvoice.customerId)
              : formData.customerId,
          invoiceId: isAdvance ? null : formData.invoiceId,
        }),
      });
      setSuccessMsg('Payment recorded successfully.');
      setIsModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to record payment');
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
            <CreditCard className="w-3.5 h-3.5 text-navy" />
            <span>Receivables & Collections</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Payment Collections</h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => { setIsAdvance(true); setIsModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-3 bg-white hover:bg-glacier/10 text-navy font-extrabold text-xs rounded-xl border border-navy/15 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Advance</span>
          </button>
          <button
            onClick={() => { setIsAdvance(false); setIsModalOpen(true); }}
            className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
          >
            <Plus className="w-4 h-4" />
            <span>Record Payment</span>
          </button>
        </div>
      </div>

      {/* Search & filters */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-navy/10 flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
            placeholder="Search payment #, customer, invoice, reference..."
            className="w-full pl-10 pr-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
          />
        </div>
        <select
          value={filters.customerId}
          onChange={(e) => setFilters((prev) => ({ ...prev, customerId: e.target.value }))}
          className="px-3 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
        >
          <option value="">All Customers</option>
          {customerOptions.map((c) => (
            <option key={c.id} value={c.id}>{c.customerName}</option>
          ))}
        </select>
        <select
          value={filters.method}
          onChange={(e) => setFilters((prev) => ({ ...prev, method: e.target.value }))}
          className="px-3 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
        >
          <option value="">All Methods</option>
          {paymentMethods.map((method) => (
            <option key={method} value={method}>{method}</option>
          ))}
        </select>
        <select
          value={filters.status}
          onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value }))}
          className="px-3 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
        >
          <option value="">All Status</option>
          {paymentStatuses.map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => setFilters({ search: '', customerId: '', method: '', status: '' })}
            className="px-3 py-2 bg-workspace hover:bg-navy/5 text-navy font-bold text-xs rounded-xl border border-navy/10"
          >
            Clear
          </button>
        )}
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
              <th className="py-4 px-6">Payment Number</th>
              <th className="py-4 px-6">Date & Time</th>
              <th className="py-4 px-6">Customer</th>
              <th className="py-4 px-6">Invoice</th>
              <th className="py-4 px-6">Method</th>
              <th className="py-4 px-6">Reference #</th>
              <th className="py-4 px-6">Amount</th>
              <th className="py-4 px-6 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={8} className="py-8 text-center text-navy/40 font-semibold">Loading payments...</td></tr>
            ) : payments.length === 0 ? (
              <tr><td colSpan={8} className="py-8 text-center text-navy/40 font-semibold">No payments recorded.</td></tr>
            ) : filteredPayments.length === 0 ? (
              <tr><td colSpan={8} className="py-8 text-center text-navy/40 font-semibold">No payments match your search or filters.</td></tr>
            ) : (
              filteredPayments.map((p) => (
                <tr key={p.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6 font-extrabold text-navy font-mono">{p.paymentNumber}</td>
                  <td className="py-4 px-6 font-mono text-navy/60 text-[11px] whitespace-nowrap">
                    {p.paymentDate || p.createdAt ? new Date(p.paymentDate || p.createdAt).toLocaleString() : '-'}
                  </td>
                  <td className="py-4 px-6 font-bold text-navy">{p.customer?.customerName || 'Unknown'}</td>
                  <td className="py-4 px-6 font-mono text-navy/70">{p.invoice?.invoiceNumber || 'Advance'}</td>
                  <td className="py-4 px-6 text-navy/80">{p.paymentMethod}</td>
                  <td className="py-4 px-6 font-mono text-navy/60">{p.referenceNumber || 'N/A'}</td>
                  <td className="py-4 px-6 font-extrabold text-emerald-700">₹{p.amount}</td>
                  <td className="py-4 px-6 text-right">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">{p.status}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-navy/10">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-navy">Record Customer Payment</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-navy/40 hover:text-navy"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Customer</label>
                <select
                  required
                  value={formData.customerId}
                  onChange={(e) => setFormData({ ...formData, customerId: e.target.value, invoiceId: '' })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  {customerOptions.map((c) => (
                    <option key={c.id} value={c.id}>{c.customerName} ({c.customerCode})</option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2 text-[11px] font-bold text-navy/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isAdvance}
                  onChange={(e) => setIsAdvance(e.target.checked)}
                  className="rounded border-navy/30 text-glacier focus:ring-glacier"
                />
                Record as advance payment (not applied to an invoice)
              </label>

              {!isAdvance && (
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Apply to Invoice (Optional)</label>
                <select
                  value={formData.invoiceId}
                  onChange={(e) => {
                    const invoiceId = e.target.value;
                    const invoice = customerInvoices.find((inv) => inv.id === invoiceId);
                    setFormData((prev) => ({
                      ...prev,
                      invoiceId,
                      ...(invoice ? { amount: String(invoice.outstandingAmount ?? '') } : {}),
                    }));
                  }}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  {customerInvoices.length === 0 && <option value="">No outstanding invoice</option>}
                  {customerInvoices.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.invoiceNumber} - Outstanding ₹{inv.outstandingAmount}
                    </option>
                  ))}
                </select>
                {customerInvoices.length === 0 && (
                  <p className="text-[10px] font-bold text-navy/40 mt-1">No outstanding invoice for this customer.</p>
                )}
              </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Amount Received (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max={!isAdvance && availableToCollect > 0 ? availableToCollect : undefined}
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                  {isAdvance ? (
                    <p className="text-[10px] font-bold text-amber-700 mt-1">
                      Advance payment: recorded without reducing any invoice.
                    </p>
                  ) : (
                    <>
                      <p className="text-[10px] font-bold text-navy/50 mt-1">
                        Available to collect: ₹{availableToCollect.toLocaleString()}
                      </p>
                      {enteredAmount > 0 && enteredAmount < availableToCollect && (
                        <p className="text-[10px] font-bold text-emerald-700">
                          Remaining after payment: ₹{remainingAfterPayment.toLocaleString()}
                        </p>
                      )}
                      {exceedsAvailable && (
                        <p className="text-[10px] font-bold text-red-600">
                          Cannot enter more than ₹{availableToCollect.toLocaleString()}
                        </p>
                      )}
                    </>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Payment Method</label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  >
                    <option value="CASH">Cash</option>
                    <option value="UPI">UPI</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                    <option value="CHEQUE">Cheque</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Reference Number</label>
                <input
                  type="text"
                  value={formData.referenceNumber}
                  onChange={(e) => setFormData({ ...formData, referenceNumber: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-mono font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button
                  type="submit"
                  disabled={(!isAdvance && (exceedsAvailable || availableToCollect <= 0)) || enteredAmount <= 0 || saving}
                  className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Payment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

