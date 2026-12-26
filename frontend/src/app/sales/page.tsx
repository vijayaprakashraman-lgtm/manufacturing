'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { apiRequest } from '@/services/api';
import {
  AlertCircle,
  CreditCard,
  FileText,
  Phone,
  Printer,
  Search,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import CustomersPage from './customers/page';
import InvoicesPage from './invoices/page';
import { PaymentsScreen } from '@/components/sales/PaymentsScreen';

type PopupId = 'customers' | 'invoices' | 'payment' | null;

interface CustomerGroup {
  key: string;
  name: string;
  phone: string;
  customerId: string;
  customerIds: string[];
  invoiceCount: number;
  billed: number;
  collected: number;
  outstanding: number;
}

interface StatementTarget {
  phone: string;
  customerId: string;
  name: string;
}

const customerIdOf = (record: any) =>
  record?.customer?.id || record?.customer?._id || record?.customerId || '';

const escapeHtml = (value: any) =>
  String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] as string));

const money = (value: any) => `₹${Number(value || 0).toLocaleString()}`;

const Popup: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Render on document.body so no ancestor (stacking context, overflow,
  // sticky header) can leave a gap around the overlay.
  return createPortal(
    <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm z-50 overflow-y-auto">
      <div className="flex min-h-full items-center justify-center p-3 sm:p-6">
        <div className="bg-workspace rounded-3xl max-w-6xl w-full p-4 sm:p-6 border border-navy/10 relative">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base sm:text-lg font-extrabold text-navy">{title}</h2>
            <button onClick={onClose} className="text-navy/40 hover:text-navy p-1 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>,
    document.body
  );
};

const SummaryCard: React.FC<{ label: string; value: number; tone: 'emerald' | 'red' | 'amber' | 'navy' }> = ({ label, value, tone }) => {
  const tones = {
    emerald: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    red: 'text-red-700 bg-red-50 border-red-200',
    amber: 'text-amber-700 bg-amber-50 border-amber-200',
    navy: 'text-navy bg-workspace border-navy/10',
  };
  return (
    <div className={`p-4 rounded-2xl border ${tones[tone]}`}>
      <p className="text-[10px] font-extrabold uppercase tracking-wider opacity-70">{label}</p>
      <p className="text-lg font-black mt-1">{money(value)}</p>
    </div>
  );
};

export default function SalesHubPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const [activePopup, setActivePopup] = useState<PopupId>(null);
  const [paymentCustomerId, setPaymentCustomerId] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');

  const [statementTarget, setStatementTarget] = useState<StatementTarget | null>(null);
  const [statement, setStatement] = useState<any>(null);
  const [statementLoading, setStatementLoading] = useState(false);
  const [statementError, setStatementError] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [customersRes, invoicesRes, paymentsRes] = await Promise.all([
        apiRequest('/sales/customers'),
        apiRequest('/sales/invoices'),
        apiRequest('/sales/payments'),
      ]);

      setData({
        customers: customersRes.data?.customers || [],
        invoices: invoicesRes.data?.invoices || [],
        payments: paymentsRes.data?.payments || [],
      });
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch sales data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Load the customer statement by phone number.
  useEffect(() => {
    if (!statementTarget) return;
    let cancelled = false;

    const loadStatement = async () => {
      setStatementLoading(true);
      setStatementError('');
      setStatement(null);

      try {
        const query = statementTarget.phone
          ? `phone=${encodeURIComponent(statementTarget.phone)}`
          : `customerId=${encodeURIComponent(statementTarget.customerId)}`;
        const res = await apiRequest(`/sales/customers/statement?${query}`);
        if (!cancelled) setStatement(res.data);
      } catch (err: any) {
        if (!cancelled) setStatementError(err.message || 'Failed to load customer statement');
      } finally {
        if (!cancelled) setStatementLoading(false);
      }
    };

    loadStatement();
    return () => {
      cancelled = true;
    };
  }, [statementTarget]);

  const customers = data?.customers || [];
  const invoices = data?.invoices || [];
  const payments = data?.payments || [];

  // One row per real customer: the phone number is the key.
  const groupsMap = new Map<string, CustomerGroup>();
  for (const customer of customers) {
    const phone = String(customer.mobileNumber || '').replace(/\D/g, '').slice(-10);
    const key = phone || customer.id;
    if (!groupsMap.has(key)) {
      groupsMap.set(key, {
        key,
        name: customer.customerName,
        phone,
        customerId: customer.id,
        customerIds: [],
        invoiceCount: 0,
        billed: 0,
        collected: 0,
        outstanding: 0,
      });
    }
    groupsMap.get(key)!.customerIds.push(customer.id);
  }

  const groupForCustomer = (customerId: string) =>
    Array.from(groupsMap.values()).find((group) => group.customerIds.includes(customerId));

  for (const invoice of invoices) {
    const group = groupForCustomer(customerIdOf(invoice));
    if (!group) continue;
    group.invoiceCount += 1;
    group.billed += Number(invoice.grandTotal || 0);
    group.outstanding += Number(invoice.outstandingAmount || 0);
  }

  for (const payment of payments) {
    const group = groupForCustomer(customerIdOf(payment));
    if (group) group.collected += Number(payment.amount || 0);
  }

  const groups = Array.from(groupsMap.values()).sort((a, b) => b.outstanding - a.outstanding);

  const visibleGroups = groups.filter((group) => {
    const query = customerSearch.trim().toLowerCase();
    if (!query) return true;
    return group.name.toLowerCase().includes(query) || group.phone.includes(query);
  });

  const closePopup = () => {
    setActivePopup(null);
    setPaymentCustomerId('');
    fetchData();
  };

  const printStatement = () => {
    if (!statement || !statementTarget) return;
    const win = window.open('', '_blank', 'width=820,height=640');
    if (!win) return;

    const invoiceRows = (statement.invoices || [])
      .map(
        (inv: any) => `<tr>
          <td>${escapeHtml(inv.invoiceNumber)}</td>
          <td>${escapeHtml(new Date(inv.invoiceDate || inv.createdAt).toLocaleString())}</td>
          <td style="text-align:right">${money(inv.grandTotal)}</td>
          <td style="text-align:right">${money(inv.paidAmount)}</td>
          <td style="text-align:right">${money(inv.outstandingAmount)}</td>
          <td>${escapeHtml(inv.status)}</td>
        </tr>`
      )
      .join('');

    const paymentRows = (statement.payments || [])
      .map(
        (pay: any) => `<tr>
          <td>${escapeHtml(pay.paymentNumber)}</td>
          <td>${escapeHtml(new Date(pay.paymentDate || pay.createdAt).toLocaleString())}</td>
          <td>${escapeHtml(pay.paymentMethod || '-')}</td>
          <td>${escapeHtml(pay.invoiceNumber || 'Advance')}</td>
          <td style="text-align:right">${money(pay.amount)}</td>
        </tr>`
      )
      .join('');

    win.document.write(`<!doctype html><html><head><title>Statement - ${escapeHtml(statementTarget.name)}</title>
      <style>
        body { font-family: system-ui, Arial, sans-serif; padding: 32px; color: #0C1B48; }
        h1 { font-size: 20px; margin: 0 0 4px; }
        h2 { font-size: 14px; margin: 24px 0 8px; }
        table { width: 100%; border-collapse: collapse; }
        th, td { border-bottom: 1px solid #ddd; padding: 6px 8px; font-size: 11px; text-align: left; }
        .summary { display: flex; gap: 16px; margin-top: 12px; }
        .summary div { border: 1px solid #ddd; border-radius: 8px; padding: 8px 12px; font-size: 12px; }
      </style></head><body>
      <h1>Villzone Manufacturing ERP</h1>
      <p style="font-size:12px;line-height:1.6">
        Customer: <strong>${escapeHtml(statementTarget.name)}</strong><br/>
        Phone: ${escapeHtml(statementTarget.phone || '-')}<br/>
        Generated: ${escapeHtml(new Date().toLocaleString())}
      </p>
      <div class="summary">
        <div>Overall Paid<br/><strong>${money(statement.summary?.overallPaid)}</strong></div>
        <div>Pending Payment<br/><strong>${money(statement.summary?.pendingPayment)}</strong></div>
        <div>Advanced Paid<br/><strong>${money(statement.summary?.advancedPaid)}</strong></div>
        <div>Total Billed<br/><strong>${money(statement.summary?.totalBilled)}</strong></div>
      </div>
      <h2>Invoices</h2>
      <table><thead><tr><th>Invoice</th><th>Date</th><th style="text-align:right">Total</th><th style="text-align:right">Paid</th><th style="text-align:right">Outstanding</th><th>Status</th></tr></thead><tbody>${invoiceRows || '<tr><td colspan="6">No invoices</td></tr>'}</tbody></table>
      <h2>Payments</h2>
      <table><thead><tr><th>Payment</th><th>Date &amp; Time</th><th>Method</th><th>Invoice</th><th style="text-align:right">Amount</th></tr></thead><tbody>${paymentRows || '<tr><td colspan="5">No payments</td></tr>'}</tbody></table>
      </body></html>`);
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-navy tracking-tight">Sales Workspace</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActivePopup('customers')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-glacier/10 text-navy font-extrabold text-xs rounded-xl border border-navy/10 transition-colors"
          >
            <UserCheck className="w-4 h-4 text-glacier" /> New Customer
          </button>
          <button
            onClick={() => setActivePopup('invoices')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-glacier/10 text-navy font-extrabold text-xs rounded-xl border border-navy/10 transition-colors"
          >
            <FileText className="w-4 h-4 text-glacier" /> Issue Invoice
          </button>
          <button
            onClick={() => { setPaymentCustomerId(''); setActivePopup('payment'); }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl border border-lemon/60 shadow-sm transition-colors"
          >
            <CreditCard className="w-4 h-4" /> Collect Payment
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-700 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Customer report: one row per phone number */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        <div className="p-6 pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-glacier" />
            <span>Customer Sales & Collections</span>
          </h2>
          <div className="flex items-center gap-2">
            <span className="hidden md:inline text-[10px] font-extrabold text-navy/40 uppercase tracking-wider">Grouped by phone number</span>
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-navy/40 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search name or phone..."
                className="w-full pl-9 pr-3 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              />
            </div>
          </div>
        </div>
        <table className="w-full text-left border-collapse min-w-[860px] mt-4">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Customer</th>
              <th className="py-4 px-6">Phone</th>
              <th className="py-4 px-6">Billed</th>
              <th className="py-4 px-6">Collected</th>
              <th className="py-4 px-6">Outstanding</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">Loading customers...</td></tr>
            ) : groups.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">No customers yet.</td></tr>
            ) : visibleGroups.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">No customers match your search.</td></tr>
            ) : (
              visibleGroups.map((group) => (
                <tr key={group.key} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6 font-extrabold text-navy">{group.name}</td>
                  <td className="py-4 px-6 font-mono text-navy/70">
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-glacier" />
                      {group.phone || 'No phone'}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-extrabold text-navy">{money(group.billed)}</td>
                  <td className="py-4 px-6 font-extrabold text-emerald-700">{money(group.collected)}</td>
                  <td className="py-4 px-6 font-extrabold text-red-700">{money(group.outstanding)}</td>
                  <td className="py-4 px-6 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => { setPaymentCustomerId(group.customerId); setActivePopup('payment'); }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-lemon/40 hover:bg-lemon text-navy rounded-lg text-[11px] font-extrabold border border-lemon/60 transition-colors"
                      >
                        <CreditCard className="w-3.5 h-3.5" /> Payment
                      </button>
                      <button
                        onClick={() => setStatementTarget({ phone: group.phone, customerId: group.customerId, name: group.name })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-glacier/15 hover:bg-glacier text-navy rounded-lg text-[11px] font-bold border border-glacier/30 transition-colors"
                      >
                        <FileText className="w-3.5 h-3.5" /> Invoice
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Popups reusing the existing screens */}
      {activePopup === 'customers' && (
        <Popup title="Customers" onClose={closePopup}>
          <CustomersPage />
        </Popup>
      )}
      {activePopup === 'invoices' && (
        <Popup title="Sales Invoices" onClose={closePopup}>
          <InvoicesPage />
        </Popup>
      )}
      {activePopup === 'payment' && (
        <Popup title="Collect Payment" onClose={closePopup}>
          <PaymentsScreen initialCustomerId={paymentCustomerId || undefined} />
        </Popup>
      )}

      {/* Customer statement popup */}
      {statementTarget && (
        <Popup title="Customer Statement" onClose={() => setStatementTarget(null)}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <p className="text-sm font-extrabold text-navy">{statementTarget.name}</p>
              <p className="text-[11px] font-mono text-navy/50 flex items-center gap-1">
                <Phone className="w-3 h-3" /> {statementTarget.phone || 'No phone'}
              </p>
            </div>
            <button
              onClick={printStatement}
              disabled={!statement}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl border border-lemon/60 shadow-sm disabled:opacity-50"
            >
              <Printer className="w-4 h-4" /> Send / PDF
            </button>
          </div>

          {statementError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-700 text-xs font-semibold mb-4">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{statementError}</span>
            </div>
          )}

          {statementLoading ? (
            <p className="py-10 text-center text-xs font-bold text-navy/40">Loading statement...</p>
          ) : statement && (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                <SummaryCard label="Overall Paid" value={statement.summary?.overallPaid} tone="emerald" />
                <SummaryCard label="Pending Payment" value={statement.summary?.pendingPayment} tone="red" />
                <SummaryCard label="Advanced Paid" value={statement.summary?.advancedPaid} tone="amber" />
                <SummaryCard label="Total Billed" value={statement.summary?.totalBilled} tone="navy" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl border border-navy/10 p-4">
                  <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-3">Invoices ({statement.invoices?.length || 0})</h3>
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {(statement.invoices || []).length === 0 ? (
                      <p className="text-[11px] font-semibold text-navy/40 py-4 text-center">No invoices.</p>
                    ) : statement.invoices.map((inv: any) => (
                      <div key={inv.id} className="p-3 rounded-xl bg-workspace border border-navy/10 text-[11px] font-semibold">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-extrabold text-navy">{inv.invoiceNumber}</span>
                          <span className="text-[10px] font-extrabold text-navy/50">{String(inv.status || '').replace(/_/g, ' ')}</span>
                        </div>
                        <div className="flex items-center justify-between mt-1 text-navy/60">
                          <span>{new Date(inv.invoiceDate || inv.createdAt).toLocaleString()}</span>
                          <span>
                            Paid <strong className="text-emerald-700">{money(inv.paidAmount)}</strong> · Pending{' '}
                            <strong className="text-red-700">{money(inv.outstandingAmount)}</strong>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-navy/10 p-4">
                  <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-3">Payments ({statement.payments?.length || 0})</h3>
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {(statement.payments || []).length === 0 ? (
                      <p className="text-[11px] font-semibold text-navy/40 py-4 text-center">No payments.</p>
                    ) : statement.payments.map((pay: any) => (
                      <div key={pay.id} className="p-3 rounded-xl bg-workspace border border-navy/10 text-[11px] font-semibold">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-extrabold text-navy">{pay.paymentNumber}</span>
                          <span className="font-extrabold text-emerald-700">{money(pay.amount)}</span>
                        </div>
                        <div className="flex items-center justify-between mt-1 text-navy/60">
                          <span>{new Date(pay.paymentDate || pay.createdAt).toLocaleString()}</span>
                          <span className="font-mono">{pay.invoiceNumber || 'Advance'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}
        </Popup>
      )}
    </div>
  );
}
