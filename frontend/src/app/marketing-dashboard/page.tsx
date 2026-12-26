'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/services/api';
import {
  TrendingUp,
  PackageCheck,
  ShoppingCart,
  UserPlus,
  History,
  AlertCircle,
  CheckCircle2,
  Users,
  Target,
  Sparkles,
  Printer,
  Receipt,
  Tag,
  Percent,
  Calculator,
  Search,
  Eye,
  Send,
  PlusCircle,
  Trash2
} from 'lucide-react';

interface Product {
  id: string;
  name: string;
  sku: string;
  basePrice?: number;
  standardPrice?: number;
  gstRate?: number;
}

interface Customer {
  id: string;
  customerCode: string;
  customerName: string;
  mobileNumber: string;
  outstandingBalance?: number;
}

interface Invoice {
  id: string;
  invoiceNumber: string;
  subTotal?: number;
  taxTotal?: number;
  grandTotal: number;
  outstandingAmount?: number;
  createdAt: string;
  customerId?: { _id?: string; id?: string; customerName: string; customerCode?: string };
  locationId?: { name: string };
  items?: Array<{
    productId?: { name: string };
    quantity: number;
    unitPrice: number;
    subTotal: number;
  }>;
}

interface SaleLineItem {
  id: string;
  productId: string;
  productSearch: string;
  isProdDropdownOpen?: boolean;
  quantity: string;
  discountType: 'PERCENT' | 'AMOUNT';
  discountValue: string;
}

export default function MarketingDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Target Metrics
  const [monthlyTarget, setMonthlyTarget] = useState<number>(0);
  const [achievedTarget, setAchievedTarget] = useState<number>(0);

  // Data lists
  const [products, setProducts] = useState<Product[]>([]);
  const [inventoryBalances, setInventoryBalances] = useState<Record<string, number>>({});
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);

  // Sales Form State
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [lineItems, setLineItems] = useState<SaleLineItem[]>([
    {
      id: '1',
      productId: '',
      productSearch: '',
      isProdDropdownOpen: false,
      quantity: '',
      discountType: 'PERCENT',
      discountValue: '',
    },
  ]);
  const [gstRate, setGstRate] = useState<string>('0');
  const [recordingSale, setRecordingSale] = useState(false);

  // Invoice Receipt Modal State
  const [generatedInvoice, setGeneratedInvoice] = useState<Invoice | null>(null);

  // Search & Filter States
  const [customerSearch, setCustomerSearch] = useState('');
  const [isCustDropdownOpen, setIsCustDropdownOpen] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [isProdDropdownOpen, setIsProdDropdownOpen] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState('');
  const [salesHistorySearch, setSalesHistorySearch] = useState('');
  const [currentUserId, setCurrentUserId] = useState('');

  // Add Customer Modal State
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [custName, setCustName] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custAddress, setCustAddress] = useState('');

  const fetchMarketingData = async () => {
    try {
      setLoading(true);

      const [empRes, prodRes, invRes, custRes, invcRes] = await Promise.all([
        apiRequest('/auth/me'),
        apiRequest('/products'),
        apiRequest('/inventory'),
        apiRequest('/sales/customers'),
        apiRequest('/sales/invoices'),
      ]);

      const fetchedInvoices = invcRes.data?.invoices || [];
      setProducts(prodRes.data?.products || []);
      setCustomers(custRes.data?.customers || []);
      setInvoices(fetchedInvoices);

      if (empRes.data) {
        const uId = empRes.data.id || empRes.data._id;
        if (uId) setCurrentUserId(uId);
      }

      const empData = empRes.data?.employee || empRes.data?.user?.employee;
      const totalSalesFromInvoices = fetchedInvoices.reduce(
        (sum: number, inv: any) => sum + Number(inv.grandTotal || 0),
        0
      );

      if (empData) {
        setMonthlyTarget(empData.monthlyTarget || 0);
        setAchievedTarget(empData.achievedTarget || totalSalesFromInvoices);
      } else {
        setAchievedTarget(totalSalesFromInvoices);
      }

      const invMap: Record<string, number> = {};
      const invList = invRes.data?.balances || [];
      for (const b of invList) {
        if (b.itemId) {
          invMap[b.itemId] = (invMap[b.itemId] || 0) + Number(b.availableQuantity || 0);
        }
      }
      setInventoryBalances(invMap);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch marketing workspace data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMarketingData();
  }, []);

  // Line item handlers
  const handleAddLineItem = () => {
    setLineItems((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        productId: '',
        productSearch: '',
        isProdDropdownOpen: false,
        quantity: '',
        discountType: 'PERCENT',
        discountValue: '',
      },
    ]);
  };

  const handleRemoveLineItem = (id: string) => {
    if (lineItems.length <= 1) return;
    setLineItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateLineItem = (id: string, updates: Partial<SaleLineItem>) => {
    setLineItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  // Live Calculations
  const selectedCust = customers.find((c) => c.id === selectedCustomerId);

  let existingCustomerBalance = selectedCust?.outstandingBalance || 0;
  if (!existingCustomerBalance && selectedCustomerId) {
    existingCustomerBalance = invoices
      .filter((inv) => {
        const cId = typeof inv.customerId === 'object' ? (inv.customerId?._id || inv.customerId?.id) : inv.customerId;
        return cId === selectedCustomerId;
      })
      .reduce((sum, inv) => sum + Number(inv.outstandingAmount || 0), 0);
  }

  // Multi-Item Calculations
  let subTotalAmount = 0;
  let totalItemsQuantity = 0;

  const calculatedItems = lineItems.map((item) => {
    const prod = products.find((p) => p.id === item.productId);
    const managerRate = prod?.standardPrice || prod?.basePrice || 0;
    const availableStock = item.productId ? (inventoryBalances[item.productId] || 0) : 0;
    const qtyNum = parseFloat(item.quantity) || 0;
    const discNum = parseFloat(item.discountValue) || 0;

    let unitDiscountAmount = 0;
    if (item.discountType === 'PERCENT') {
      unitDiscountAmount = (managerRate * Math.min(100, Math.max(0, discNum))) / 100;
    } else {
      unitDiscountAmount = Math.min(managerRate, Math.max(0, discNum));
    }

    const netUnitPrice = Math.max(0, managerRate - unitDiscountAmount);
    const lineSubtotal = netUnitPrice * qtyNum;

    subTotalAmount += lineSubtotal;
    totalItemsQuantity += qtyNum;

    return {
      ...item,
      product: prod,
      managerRate,
      availableStock,
      qtyNum,
      discNum,
      unitDiscountAmount,
      netUnitPrice,
      lineSubtotal,
    };
  });

  const gstNum = parseFloat(gstRate) || 0;
  const taxAmount = subTotalAmount * (gstNum / 100);
  const grandTotalAmount = subTotalAmount + taxAmount;

  // Filter Customers based on search query
  const filteredCustomers = customers.filter((c) => {
    const q = customerSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      (c.customerName || '').toLowerCase().includes(q) ||
      (c.customerCode || '').toLowerCase().includes(q) ||
      (c.mobileNumber || '').toLowerCase().includes(q)
    );
  });

  // Filter Products based on search query
  const filteredProducts = products.filter((p) => {
    const q = productSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      (p.name || '').toLowerCase().includes(q) ||
      (p.sku || '').toLowerCase().includes(q)
    );
  });

  // Filter Catalog Table based on search query
  const filteredCatalog = products.filter((p) => {
    const q = catalogSearch.toLowerCase().trim();
    if (!q) return true;
    return (
      (p.name || '').toLowerCase().includes(q) ||
      (p.sku || '').toLowerCase().includes(q)
    );
  });

  // Filter Invoices based on search query & logged in user
  const filteredInvoices = invoices.filter((inv: any) => {
    const q = salesHistorySearch.toLowerCase().trim();
    if (!q) return true;
    const invNum = (inv.invoiceNumber || '').toLowerCase();
    const custName = (inv.customerId?.customerName || inv.customer?.customerName || '').toLowerCase();
    const total = (inv.grandTotal || '').toString();
    const date = inv.createdAt ? new Date(inv.createdAt).toLocaleDateString() : '';
    const itemNames = (inv.items || [])
      .map((item: any) => (typeof item.productId === 'object' ? item.productId?.name : '') || '')
      .join(' ')
      .toLowerCase();

    return invNum.includes(q) || custName.includes(q) || total.includes(q) || date.includes(q) || itemNames.includes(q);
  });

  const handleRecordSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId) {
      setErrorMsg('Please select a customer.');
      return;
    }

    const validItems = calculatedItems.filter((i) => i.productId && i.qtyNum > 0);
    if (validItems.length === 0) {
      setErrorMsg('Please select at least one product with a valid quantity.');
      return;
    }

    for (const item of validItems) {
      if (item.qtyNum > item.availableStock) {
        setErrorMsg(`Insufficient stock for "${item.product?.name || 'product'}"! Available: ${item.availableStock} units.`);
        return;
      }
    }

    setErrorMsg('');
    setSuccessMsg('');
    setRecordingSale(true);

    try {
      const userStr = localStorage.getItem('user');
      let locId = '';
      if (userStr) {
        try {
          locId = JSON.parse(userStr).locationId || '';
        } catch (e) {}
      }

      const postItems = validItems.map((i) => ({
        productId: i.productId,
        quantity: i.qtyNum,
        unitPrice: i.netUnitPrice,
      }));

      const res = await apiRequest('/sales/invoices', {
        method: 'POST',
        body: JSON.stringify({
          locationId: locId || (customers[0] ? (customers[0] as any).locationId : ''),
          customerId: selectedCustomerId,
          gstRate: gstNum,
          items: postItems,
        }),
      });

      const invData = res.data;
      setGeneratedInvoice(invData);
      setSuccessMsg(`Sales invoice ${invData?.invoiceNumber || ''} generated successfully! Stock automatically deducted.`);

      // Reset form
      setSelectedCustomerId('');
      setCustomerSearch('');
      setGstRate('0');
      setLineItems([
        {
          id: Date.now().toString(),
          productId: '',
          productSearch: '',
          isProdDropdownOpen: false,
          quantity: '',
          discountType: 'PERCENT',
          discountValue: '',
        },
      ]);
      fetchMarketingData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to generate sales invoice');
    } finally {
      setRecordingSale(false);
    }
  };

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!custName || !custPhone) return;

    setErrorMsg('');
    setSuccessMsg('');

    try {
      await apiRequest('/sales/customers', {
        method: 'POST',
        body: JSON.stringify({
          customerName: custName,
          mobileNumber: custPhone,
          billingAddress: custAddress,
        }),
      });

      setSuccessMsg('New customer created successfully!');
      setIsCustomerModalOpen(false);
      setCustName('');
      setCustPhone('');
      setCustAddress('');
      fetchMarketingData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create customer');
    }
  };

  const sendInvoiceWhatsApp = (inv: any) => {
    if (!inv) return;
    const cust = inv.customerId || inv.customer;
    const digits = String(cust?.mobileNumber || '').replace(/\D/g, '');
    const phone = digits.length === 10 ? `91${digits}` : digits;

    const lines = [
      `*Sales Invoice: ${inv.invoiceNumber}*`,
      `Customer: ${cust?.customerName || 'Customer'}`,
      `Date: ${new Date(inv.createdAt || Date.now()).toLocaleDateString()}`,
      `Grand Total: ₹${Number(inv.grandTotal || 0).toLocaleString()}`,
    ];

    if (inv.items && inv.items.length > 0) {
      lines.push('', '*Items Purchased:*');
      inv.items.forEach((item: any) => {
        const prodName = typeof item.productId === 'object' ? item.productId?.name : 'Product';
        lines.push(`• ${prodName} - Qty: ${item.quantity} @ ₹${item.unitPrice}/unit`);
      });
    }

    lines.push('', 'Thank you for your business!');
    const text = encodeURIComponent(lines.join('\n'));
    if (phone) {
      window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
    } else {
      window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
    }
  };

  const targetPercentage = monthlyTarget > 0 ? Math.min(100, Math.round((achievedTarget / monthlyTarget) * 100)) : 0;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3.5 py-1.5 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-navy" />
            <span>Marketing Representative Workspace</span>
          </div>
          <h1 className="text-2xl font-black text-navy tracking-tight">Single-Screen Sales & Invoice Hub</h1>
        </div>

        <button
          onClick={() => setIsCustomerModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60 transition-all w-fit"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add New Customer</span>
        </button>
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

      {/* Target Progress Gauge Card */}
      <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <span className="text-[10px] font-extrabold text-navy/50 uppercase tracking-wider flex items-center gap-1.5">
              <Target className="w-4 h-4 text-glacier" />
              Monthly Sales Target Assigned by Manager
            </span>
            <h2 className="text-xl font-black text-navy mt-1">
              ₹{achievedTarget.toLocaleString()} / <span className="text-navy/50 font-bold">₹{monthlyTarget.toLocaleString()}</span>
            </h2>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black text-emerald-700">{targetPercentage}%</span>
            <span className="block text-[11px] font-bold text-navy/50">Target Achieved</span>
          </div>
        </div>

        <div className="w-full bg-workspace h-4 rounded-full overflow-hidden border border-navy/10">
          <div
            className="bg-gradient-to-r from-glacier to-lemon h-full transition-all duration-500 rounded-full"
            style={{ width: `${targetPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        {/* Left Column: Sales Form & Invoice Generator */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm space-y-4">
            <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-glacier" />
              <span>Record Product Sale & Generate Invoice</span>
            </h2>

            <form onSubmit={handleRecordSale} className="space-y-4 pt-2">
              {/* 1. Customer Selector (Searchable Combobox) */}
              <div className="relative">
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                  Select Customer *
                </label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-navy/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    required={!selectedCustomerId}
                    value={customerSearch}
                    onFocus={() => setIsCustDropdownOpen(true)}
                    onChange={(e) => {
                      setCustomerSearch(e.target.value);
                      setSelectedCustomerId('');
                      setIsCustDropdownOpen(true);
                    }}
                    placeholder="Search customer by name, code, or mobile..."
                    className="w-full pl-9 pr-14 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy placeholder:text-navy/40 focus:outline-none focus:ring-2 focus:ring-glacier"
                  />
                  {selectedCustomerId ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCustomerId('');
                        setCustomerSearch('');
                        setIsCustDropdownOpen(true);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-emerald-700 hover:text-red-600 text-[11px] font-extrabold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200"
                    >
                      ✓ Selected (Clear)
                    </button>
                  ) : customerSearch ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCustomerSearch('');
                        setIsCustDropdownOpen(true);
                      }}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-navy/40 hover:text-navy text-xs font-bold px-1"
                    >
                      ✕
                    </button>
                  ) : null}

                  {/* Customer Dropdown List */}
                  {isCustDropdownOpen && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-navy/15 rounded-2xl shadow-xl z-30 max-h-48 overflow-y-auto divide-y divide-navy/5">
                      {filteredCustomers.length === 0 ? (
                        <div className="p-3 text-center text-xs text-navy/40 font-semibold">No customers match "{customerSearch}".</div>
                      ) : (
                        filteredCustomers.map((c) => (
                          <div
                            key={c.id}
                            onClick={() => {
                              setSelectedCustomerId(c.id);
                              setCustomerSearch(`${c.customerName} (${c.customerCode})`);
                              setIsCustDropdownOpen(false);
                            }}
                            className={`p-3 hover:bg-glacier/10 cursor-pointer transition-colors flex items-center justify-between text-xs ${
                              selectedCustomerId === c.id ? 'bg-glacier/15 font-extrabold' : ''
                            }`}
                          >
                            <div>
                              <span className="font-extrabold text-navy block">{c.customerName}</span>
                              <span className="text-[10px] text-navy/60">{c.customerCode} • {c.mobileNumber}</span>
                            </div>
                            <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
                              Balance: ₹{(c.outstandingBalance || 0).toLocaleString()}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                {selectedCust && (
                  <div className="mt-2 px-3.5 py-2 bg-amber-50/80 rounded-xl border border-amber-200/80 flex items-center justify-between text-xs">
                    <span className="font-extrabold text-amber-900">Existing Customer Balance:</span>
                    <span className="font-black text-amber-700">₹{subtotalAmountToString(existingCustomerBalance)}</span>
                  </div>
                )}
              </div>

              {/* 2. Product Line Items Section */}
              <div className="space-y-4 pt-1">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider">
                    Products & Quantities ({lineItems.length}) *
                  </label>
                  <button
                    type="button"
                    onClick={handleAddLineItem}
                    className="px-3 py-1.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl border border-lemon/60 shadow-sm transition-all flex items-center gap-1.5"
                  >
                    <PlusCircle className="w-3.5 h-3.5 text-navy" />
                    <span>+ Add Another Product</span>
                  </button>
                </div>

                {calculatedItems.map((item, index) => {
                  const itemFilteredProducts = products.filter((p) => {
                    const q = item.productSearch.toLowerCase().trim();
                    if (!q) return true;
                    return (
                      (p.name || '').toLowerCase().includes(q) ||
                      (p.sku || '').toLowerCase().includes(q)
                    );
                  });

                  return (
                    <div key={item.id} className="p-4 bg-workspace rounded-2xl border border-navy/15 space-y-3 relative">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold text-navy/60 uppercase tracking-wider">
                          Product #{index + 1}
                        </span>
                        {lineItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveLineItem(item.id)}
                            className="text-red-600 hover:text-red-700 text-xs font-extrabold flex items-center gap-1 px-2 py-0.5 rounded-md hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-red-600" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      {/* Product Selector */}
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-navy/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          required={!item.productId}
                          value={item.productSearch}
                          onFocus={() => handleUpdateLineItem(item.id, { isProdDropdownOpen: true })}
                          onChange={(e) => {
                            handleUpdateLineItem(item.id, {
                              productSearch: e.target.value,
                              productId: '',
                              isProdDropdownOpen: true,
                            });
                          }}
                          placeholder="Search product by name or SKU..."
                          className="w-full pl-9 pr-14 py-2 bg-white border border-navy/15 rounded-xl text-xs font-extrabold text-navy placeholder:text-navy/40 focus:outline-none focus:ring-2 focus:ring-glacier"
                        />
                        {item.productId ? (
                          <button
                            type="button"
                            onClick={() => {
                              handleUpdateLineItem(item.id, {
                                productId: '',
                                productSearch: '',
                                isProdDropdownOpen: true,
                              });
                            }}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-emerald-700 hover:text-red-600 text-[11px] font-extrabold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200"
                          >
                            ✓ Selected
                          </button>
                        ) : item.productSearch ? (
                          <button
                            type="button"
                            onClick={() => handleUpdateLineItem(item.id, { productSearch: '', isProdDropdownOpen: true })}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-navy/40 hover:text-navy text-xs font-bold px-1"
                          >
                            ✕
                          </button>
                        ) : null}

                        {/* Product Dropdown Overlay */}
                        {item.isProdDropdownOpen && (
                          <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-navy/15 rounded-2xl shadow-xl z-30 max-h-48 overflow-y-auto divide-y divide-navy/5">
                            {itemFilteredProducts.length === 0 ? (
                              <div className="p-3 text-center text-xs text-navy/40 font-semibold">No products match "{item.productSearch}".</div>
                            ) : (
                              itemFilteredProducts.map((p) => {
                                const avail = inventoryBalances[p.id] || 0;
                                return (
                                  <div
                                    key={p.id}
                                    onClick={() => {
                                      handleUpdateLineItem(item.id, {
                                        productId: p.id,
                                        productSearch: p.name,
                                        isProdDropdownOpen: false,
                                      });
                                      if (p.gstRate !== undefined) {
                                        setGstRate(p.gstRate.toString());
                                      }
                                    }}
                                    className={`p-2.5 hover:bg-glacier/10 cursor-pointer transition-colors flex items-center justify-between text-xs ${
                                      item.productId === p.id ? 'bg-glacier/15 font-extrabold' : ''
                                    }`}
                                  >
                                    <div>
                                      <span className="font-extrabold text-navy block">{p.name}</span>
                                      <span className="text-[10px] text-navy/60">Rate: ₹{p.standardPrice || p.basePrice || 0}</span>
                                    </div>
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                      avail > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                                    }`}>
                                      Stock: {avail}
                                    </span>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        )}
                      </div>

                      {/* Rate & Stock Badges */}
                      {item.productId && (
                        <div className="grid grid-cols-2 gap-2 p-2.5 bg-glacier/10 rounded-xl border border-glacier/30 text-xs">
                          <div>
                            <span className="block text-[10px] font-extrabold text-navy/50 uppercase">Manager Rate</span>
                            <span className="font-black text-navy">₹{item.managerRate} / unit</span>
                          </div>
                          <div>
                            <span className="block text-[10px] font-extrabold text-navy/50 uppercase">Available Stock</span>
                            <span className={`font-black ${item.availableStock > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                              {item.availableStock} Units
                            </span>
                          </div>
                        </div>
                      )}

                      {/* Quantity & Discount Inputs */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-extrabold text-navy uppercase mb-1">
                            Quantity *
                          </label>
                          <input
                            type="number"
                            required
                            min="1"
                            max={item.availableStock > 0 ? item.availableStock : 1}
                            value={item.quantity}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              if (val > item.availableStock) {
                                handleUpdateLineItem(item.id, { quantity: item.availableStock.toString() });
                              } else {
                                handleUpdateLineItem(item.id, { quantity: e.target.value });
                              }
                            }}
                            placeholder="e.g. 10"
                            className="w-full p-2 bg-white border border-navy/15 rounded-xl text-xs font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                          />
                        </div>

                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <label className="block text-[11px] font-extrabold text-navy uppercase">
                              Discount
                            </label>
                            <div className="flex items-center gap-1 bg-white rounded-lg p-0.5 border border-navy/10 text-[10px] font-bold">
                              <button
                                type="button"
                                onClick={() => handleUpdateLineItem(item.id, { discountType: 'PERCENT' })}
                                className={`px-2 py-0.5 rounded-md ${item.discountType === 'PERCENT' ? 'bg-navy text-lemon font-extrabold' : 'text-navy/60'}`}
                              >
                                %
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUpdateLineItem(item.id, { discountType: 'AMOUNT' })}
                                className={`px-2 py-0.5 rounded-md ${item.discountType === 'AMOUNT' ? 'bg-navy text-lemon font-extrabold' : 'text-navy/60'}`}
                              >
                                ₹
                              </button>
                            </div>
                          </div>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={item.discountValue}
                            onChange={(e) => handleUpdateLineItem(item.id, { discountValue: e.target.value })}
                            placeholder={item.discountType === 'PERCENT' ? 'e.g. 10 (%)' : 'e.g. 25 (₹)'}
                            className="w-full p-2 bg-white border border-navy/15 rounded-xl text-xs font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* GST Rate Field */}
              <div>
                <label className="block text-[11px] font-extrabold text-navy uppercase tracking-wider mb-1">
                  GST Rate (%)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="any"
                    value={gstRate}
                    onChange={(e) => setGstRate(e.target.value)}
                    placeholder="e.g. 18"
                    className="w-full p-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                  />
                  <div className="flex items-center gap-1">
                    {[0, 5, 12, 18, 28].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setGstRate(rate.toString())}
                        className={`px-2 py-1 rounded-lg text-[10px] font-extrabold border transition-all ${
                          gstNum === rate
                            ? 'bg-navy text-lemon border-navy'
                            : 'bg-workspace text-navy/70 border-navy/15 hover:border-navy/40'
                        }`}
                      >
                        {rate}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Live Invoice Price Calculation Summary Card */}
              {subTotalAmount > 0 && (
                <div className="p-4 rounded-2xl bg-workspace border border-navy/10 space-y-2 text-xs font-semibold">
                  <div className="flex items-center justify-between text-navy/70">
                    <span>Items Subtotal ({totalItemsQuantity} total units):</span>
                    <span className="font-extrabold text-navy">₹{subtotalAmountToString(subTotalAmount)}</span>
                  </div>
                  <div className="flex items-center justify-between text-navy/70">
                    <span>GST ({gstNum}%):</span>
                    <span className="font-bold">₹{subtotalAmountToString(taxAmount)}</span>
                  </div>
                  <div className="pt-2 border-t border-navy/10 flex items-center justify-between text-sm font-black text-navy">
                    <span>Invoice Grand Total:</span>
                    <span className="text-emerald-700">₹{subtotalAmountToString(grandTotalAmount)}</span>
                  </div>
                  {selectedCustomerId && (
                    <div className="pt-2 border-t border-navy/10 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold text-navy/80">
                        <span>Existing Customer Balance:</span>
                        <span className="font-black text-amber-700">₹{subtotalAmountToString(existingCustomerBalance)}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs font-black text-navy bg-glacier/10 p-2.5 rounded-xl border border-glacier/25 mt-1">
                        <span>Total Combined Due:</span>
                        <span className="text-sm font-black text-navy">₹{subtotalAmountToString(grandTotalAmount + existingCustomerBalance)}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={recordingSale || calculatedItems.every((i) => !i.productId || i.qtyNum <= 0)}
                className="w-full py-3.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {recordingSale ? (
                  <span className="inline-block w-4 h-4 border-2 border-navy border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <Receipt className="w-4 h-4 text-navy" />
                    <span>Generate Sales Invoice & Deduct Stock</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Available Products Catalog & Live Stock Table */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-emerald-600" />
                <span>Available Product Catalog & Stock</span>
              </h2>
              <div className="relative min-w-[180px]">
                <Search className="w-3.5 h-3.5 text-navy/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={catalogSearch}
                  onChange={(e) => setCatalogSearch(e.target.value)}
                  placeholder="Search catalog..."
                  className="w-full pl-9 pr-6 py-1.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy placeholder:text-navy/40 focus:outline-none focus:ring-2 focus:ring-glacier"
                />
                {catalogSearch && (
                  <button
                    type="button"
                    onClick={() => setCatalogSearch('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-navy/40 hover:text-navy text-xs font-bold px-1"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
                    <th className="py-3 px-4">Product Name</th>
                    <th className="py-3 px-4">Fixed Rate (₹)</th>
                    <th className="py-3 px-4 text-right">Available Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/10 text-xs font-semibold">
                  {loading ? (
                    <tr>
                      <td colSpan={3} className="py-6 text-center text-navy/40">Loading catalog...</td>
                    </tr>
                  ) : filteredCatalog.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-6 text-center text-navy/40">
                        {catalogSearch ? 'No matching products found in catalog.' : 'No products found.'}
                      </td>
                    </tr>
                  ) : (
                    filteredCatalog.map((p) => {
                      const avail = inventoryBalances[p.id] || 0;
                      return (
                        <tr key={p.id} className="hover:bg-glacier/5 transition-colors">
                          <td className="py-3 px-4 font-extrabold text-navy">{p.name}</td>
                          <td className="py-3 px-4 font-black text-navy">₹{p.standardPrice || p.basePrice || '-'}</td>
                          <td className="py-3 px-4 text-right">
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                              avail > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                            }`}>
                              {avail} Units
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Sales History Log */}
      <div className="bg-white rounded-3xl border border-navy/10 shadow-sm p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
            <History className="w-4 h-4 text-glacier" />
            <span>My Sales History Log</span>
          </h2>

          <div className="flex items-center gap-3">
            {/* Sales History Search Bar */}
            <div className="relative min-w-[220px]">
              <Search className="w-3.5 h-3.5 text-navy/40 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={salesHistorySearch}
                onChange={(e) => setSalesHistorySearch(e.target.value)}
                placeholder="Search invoice #, customer..."
                className="w-full pl-9 pr-7 py-1.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy placeholder:text-navy/40 focus:outline-none focus:ring-2 focus:ring-glacier"
              />
              {salesHistorySearch && (
                <button
                  type="button"
                  onClick={() => setSalesHistorySearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-navy/40 hover:text-navy text-xs font-bold px-1"
                >
                  ✕
                </button>
              )}
            </div>

            <span className="text-xs font-extrabold text-navy/50 bg-workspace px-3 py-1.5 rounded-full whitespace-nowrap">
              {filteredInvoices.length} Invoices
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
                <th className="py-3.5 px-5">Invoice #</th>
                <th className="py-3.5 px-5">Customer</th>
                <th className="py-3.5 px-5">Products & Selling Price</th>
                <th className="py-3.5 px-5">Grand Total (₹)</th>
                <th className="py-3.5 px-5 font-mono">Date</th>
                <th className="py-3.5 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10 text-xs font-semibold">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-navy/40">Loading sales history...</td>
                </tr>
              ) : filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-navy/40">
                    {salesHistorySearch ? 'No matching sales invoices found.' : 'No sales transactions logged yet.'}
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-glacier/5 transition-colors">
                    <td className="py-3.5 px-5 font-mono font-extrabold text-navy">{inv.invoiceNumber}</td>
                    <td className="py-3.5 px-5 font-bold text-navy">
                      {(inv.customerId as any)?.customerName || (inv as any).customer?.customerName || 'N/A'}
                    </td>
                    <td className="py-3.5 px-5">
                      {inv.items && inv.items.length > 0 ? (
                        <div className="space-y-1">
                          {inv.items.map((item: any, idx: number) => {
                            const prodName = typeof item.productId === 'object' ? item.productId?.name : 'Product';
                            return (
                              <div key={idx} className="flex flex-wrap items-center gap-1.5 text-xs">
                                <span className="font-extrabold text-navy bg-workspace px-2 py-0.5 rounded-md border border-navy/10 text-[11px]">
                                  {prodName || 'Product'}
                                </span>
                                <span className="text-navy/70 text-[11px] font-bold">
                                  Qty: <strong className="text-navy">{item.quantity}</strong> @ <strong className="text-emerald-700">₹{item.unitPrice}</strong>/unit
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <span className="text-navy/40">-</span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 font-black text-navy">₹{inv.grandTotal.toLocaleString()}</td>
                    <td className="py-3.5 px-5 text-navy/60 font-mono text-[11px]">
                      {new Date(inv.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setGeneratedInvoice(inv)}
                          className="px-3 py-1.5 bg-glacier/10 hover:bg-glacier/25 text-navy font-extrabold text-xs rounded-xl border border-glacier/30 transition-all flex items-center gap-1.5"
                          title="View Invoice Receipt"
                        >
                          <Eye className="w-3.5 h-3.5 text-navy" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => sendInvoiceWhatsApp(inv)}
                          className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-extrabold text-xs rounded-xl border border-emerald-200 transition-all flex items-center gap-1.5"
                          title="Send Invoice via WhatsApp"
                        >
                          <Send className="w-3.5 h-3.5 text-emerald-700" />
                          <span>Send</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Generated Invoice Receipt Modal */}
      {generatedInvoice && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-navy/10 space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10">
              <div className="flex items-center gap-2">
                <Receipt className="w-6 h-6 text-glacier" />
                <div>
                  <h3 className="text-lg font-black text-navy">Sales Invoice Generated</h3>
                  <p className="text-xs text-navy/60 font-mono">{generatedInvoice.invoiceNumber}</p>
                </div>
              </div>
              <button
                onClick={() => setGeneratedInvoice(null)}
                className="text-navy/40 hover:text-navy text-base font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-4 bg-workspace rounded-2xl border border-navy/10 space-y-3 text-xs">
              <div className="flex justify-between text-navy/70">
                <span>Invoice Number:</span>
                <span className="font-extrabold text-navy font-mono">{generatedInvoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between text-navy/70">
                <span>Date:</span>
                <span className="font-bold text-navy">{new Date(generatedInvoice.createdAt || Date.now()).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between text-navy/70">
                <span>Grand Total:</span>
                <span className="font-black text-emerald-700 text-sm">₹{generatedInvoice.grandTotal?.toLocaleString()}</span>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-end gap-3 border-t border-navy/10">
              <button
                type="button"
                onClick={() => sendInvoiceWhatsApp(generatedInvoice)}
                className="px-5 py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-extrabold text-xs rounded-xl border border-emerald-200 flex items-center gap-2"
              >
                <Send className="w-4 h-4 text-emerald-700" />
                <span>Send WhatsApp</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-extrabold text-xs rounded-xl border border-navy/15 flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>Print Invoice</span>
              </button>
              <button
                type="button"
                onClick={() => setGeneratedInvoice(null)}
                className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Customer Modal */}
      {isCustomerModalOpen && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 border border-navy/10">
            <div className="flex items-center justify-between pb-3 border-b border-navy/10 mb-4">
              <h3 className="text-base font-extrabold text-navy">Add New Customer</h3>
              <button onClick={() => setIsCustomerModalOpen(false)} className="text-navy/40 hover:text-navy font-bold">
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCustomer} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  placeholder="e.g. Grand Horizon Resorts"
                  className="w-full p-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                  Mobile Number *
                </label>
                <input
                  type="text"
                  required
                  value={custPhone}
                  onChange={(e) => setCustPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  className="w-full p-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                  Billing Address
                </label>
                <input
                  type="text"
                  value={custAddress}
                  onChange={(e) => setCustAddress(e.target.value)}
                  placeholder="Street, City, State"
                  className="w-full p-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-navy/10">
                <button
                  type="button"
                  onClick={() => setIsCustomerModalOpen(false)}
                  className="px-4 py-2 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60"
                >
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function subtotalAmountToString(amount: number): string {
  return amount.toFixed(2);
}

