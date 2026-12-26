'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/services/api';
import {
  Users,
  PlayCircle,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Target,
  Sparkles,
  ArrowUpRight,
  Package,
  Boxes,
  Truck,
  PlusCircle,
  Layers,
  History,
  DollarSign
} from 'lucide-react';
import Link from 'next/link';

interface Batch {
  id: string;
  batchNumber: string;
  plannedQuantity: number;
  actualQuantity?: number;
  status: string;
  createdAt: string;
  productId?: { id: string; name: string };
  variantId?: { variantName: string };
}

interface Employee {
  id: string;
  fullName: string;
  category: string;
  monthlyTarget?: number;
  achievedTarget?: number;
}

interface Product {
  id: string;
  name: string;
  sku: string;
  basePrice?: number;
}

export default function BranchDashboardPage() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Target assignment modal state
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [newTarget, setNewTarget] = useState('');

  // Rejection modal state
  const [rejectingBatch, setRejectingBatch] = useState<Batch | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Price update state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [newPrice, setNewPrice] = useState('');

  const fetchManagerData = async () => {
    try {
      setLoading(true);
      const [batchesRes, empRes, prodRes] = await Promise.all([
        apiRequest('/execution/batches?limit=500'),
        apiRequest('/employees'),
        apiRequest('/products'),
      ]);

      setBatches(batchesRes.data?.batches || []);
      setEmployees(empRes.data?.employees || []);
      setProducts(prodRes.data?.products || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch manager workspace data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManagerData();
  }, []);

  const handleApproveBatch = async (batchId: string) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await apiRequest(`/execution/batches/${batchId}/complete`, { method: 'POST' });
      setSuccessMsg('Production batch approved! Raw materials deducted and finished goods posted to inventory.');
      fetchManagerData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to approve batch completion');
    }
  };

  const handleRejectBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingBatch || !rejectionReason) return;

    setErrorMsg('');
    setSuccessMsg('');
    try {
      await apiRequest(`/execution/batches/${rejectingBatch.id}/reject`, {
        method: 'POST',
        body: JSON.stringify({ rejectionReason }),
      });
      setSuccessMsg(`Batch ${rejectingBatch.batchNumber} rejected. Reason recorded.`);
      setRejectingBatch(null);
      setRejectionReason('');
      fetchManagerData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to reject batch');
    }
  };

  const handleAssignTarget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmp || !newTarget) return;

    setErrorMsg('');
    setSuccessMsg('');
    try {
      await apiRequest(`/employees/${selectedEmp.id}/target`, {
        method: 'PATCH',
        body: JSON.stringify({ monthlyTarget: parseFloat(newTarget) }),
      });
      setSuccessMsg(`Monthly sales target assigned to ${selectedEmp.fullName}!`);
      setSelectedEmp(null);
      setNewTarget('');
      fetchManagerData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to assign target');
    }
  };

  const handleUpdatePrice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !newPrice) return;

    setErrorMsg('');
    setSuccessMsg('');
    try {
      await apiRequest(`/products/${editingProduct.id}`, {
        method: 'PUT',
        body: JSON.stringify({ basePrice: parseFloat(newPrice) }),
      });
      setSuccessMsg(`Product rate updated for ${editingProduct.name}!`);
      setEditingProduct(null);
      setNewPrice('');
      fetchManagerData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update product price');
    }
  };

  const pendingBatches = batches.filter((b) => b.status === 'SUBMITTED_FOR_REVIEW');
  const productWorkers = employees.filter((e) => e.category === 'PRODUCTION_WORKER');
  const marketingEmployees = employees.filter((e) => e.category === 'MARKETING_EMPLOYEE');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3.5 py-1.5 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-navy" />
            <span>Branch Manager Portal</span>
          </div>
          <h1 className="text-2xl font-black text-navy tracking-tight">Manager Command Workspace</h1>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/production/plans"
            className="px-4 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-md border border-lemon/60 flex items-center gap-1.5 transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Assign Production Target</span>
          </Link>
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

      {/* 1. Completion Checking & Review Section */}
      <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Batch Completion Review & Approval Queue</span>
          </h2>
          <span className="text-xs font-extrabold text-amber-800 bg-amber-100 px-3 py-1 rounded-full border border-amber-300">
            {pendingBatches.length} Pending Approval
          </span>
        </div>

        {loading ? (
          <p className="text-xs font-bold text-navy/40 py-6 text-center">Loading batch review queue...</p>
        ) : pendingBatches.length === 0 ? (
          <p className="text-xs text-navy/50 py-6 text-center font-medium bg-workspace/50 rounded-2xl border border-dashed border-navy/15">
            No production batch output reports waiting for completion approval currently.
          </p>
        ) : (
          <div className="space-y-3">
            {pendingBatches.map((batch) => (
              <div key={batch.id} className="p-4 rounded-2xl bg-workspace border border-navy/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-extrabold text-navy/50 font-mono uppercase">{batch.batchNumber}</span>
                  <h3 className="text-sm font-extrabold text-navy">{batch.productId?.name || 'Chemical Product'}</h3>
                  <p className="text-xs text-navy/60 font-semibold mt-0.5">
                    Est. Target: <strong>{batch.plannedQuantity}</strong> | Reported Output: <strong className="text-emerald-700">{batch.actualQuantity ?? batch.plannedQuantity}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleApproveBatch(batch.id)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve Completion</span>
                  </button>
                  <button
                    onClick={() => setRejectingBatch(batch)}
                    className="px-4 py-2 bg-red-50 text-red-700 hover:bg-red-100 font-extrabold text-xs rounded-xl border border-red-200 transition-all flex items-center gap-1.5"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 2. Employee Management Grid (Product Makers & Marketing Staff) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Product Maker Employees & Estimated Quantity Assignment */}
        <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-glacier" />
              <span>Product Maker Employees ({productWorkers.length})</span>
            </h2>
            <Link href="/production/plans" className="text-xs font-extrabold text-glacier hover:underline">
              Assign Target Qty
            </Link>
          </div>

          <div className="divide-y divide-navy/10">
            {productWorkers.length === 0 ? (
              <p className="text-xs text-navy/40 py-4 text-center font-semibold">No product workers found.</p>
            ) : (
              productWorkers.map((w) => (
                <div key={w.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold text-navy">{w.fullName}</p>
                    <p className="text-[11px] text-navy/50 font-semibold">Category: Production Worker</p>
                  </div>
                  <Link
                    href="/execution/batches"
                    className="px-3 py-1 bg-workspace text-navy font-bold rounded-lg text-[11px] hover:bg-glacier/15 border border-navy/10"
                  >
                    View Batch History
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Marketing Employees & Target Assignment */}
        <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
              <Target className="w-4 h-4 text-lemon text-navy" />
              <span>Marketing Employees & Targets ({marketingEmployees.length})</span>
            </h2>
          </div>

          <div className="divide-y divide-navy/10">
            {marketingEmployees.length === 0 ? (
              <p className="text-xs text-navy/40 py-4 text-center font-semibold">No marketing employees found.</p>
            ) : (
              marketingEmployees.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-extrabold text-navy">{m.fullName}</p>
                    <p className="text-[11px] text-navy/60 font-semibold">
                      Target: <strong className="text-navy">₹{(m.monthlyTarget || 0).toLocaleString()}</strong> | Achieved: <strong className="text-emerald-700">₹{(m.achievedTarget || 0).toLocaleString()}</strong>
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedEmp(m);
                      setNewTarget(String(m.monthlyTarget || ''));
                    }}
                    className="px-3 py-1 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-[11px] rounded-lg shadow-sm border border-lemon/60"
                  >
                    Set Monthly Target
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 3. Products & Pricing Control (Fixing Product Rates) */}
      <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
            <Boxes className="w-4 h-4 text-glacier" />
            <span>Products & Rate Fixing (Product Pricing)</span>
          </h2>
          <Link href="/products" className="text-xs font-extrabold text-glacier hover:underline">
            Manage Catalog & BOM Resources
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[500px]">
            <thead>
              <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-4">SKU</th>
                <th className="py-3 px-4">Current Rate (₹)</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10 text-xs font-semibold">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-3 px-4 font-extrabold text-navy">{p.name}</td>
                  <td className="py-3 px-4 font-mono text-navy/60">{p.sku}</td>
                  <td className="py-3 px-4 font-black text-navy">₹{p.basePrice || '-'}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => {
                        setEditingProduct(p);
                        setNewPrice(String(p.basePrice || ''));
                      }}
                      className="px-3 py-1 bg-workspace hover:bg-glacier/20 text-navy font-extrabold text-[11px] rounded-lg border border-navy/15"
                    >
                      Fix Rate
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Access Menu: Suppliers & Branch Resources */}
      <div className="bg-white p-6 rounded-3xl border border-navy/10 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider">Suppliers & Branch Resource Management</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link href="/suppliers" className="p-4 rounded-2xl border border-navy/15 hover:border-glacier hover:bg-glacier/5 transition-all flex items-center justify-between group">
            <span className="text-xs font-extrabold text-navy group-hover:text-glacier">Suppliers Directory</span>
            <ArrowUpRight className="w-4 h-4 text-navy/40 group-hover:text-glacier" />
          </Link>
          <Link href="/boms" className="p-4 rounded-2xl border border-navy/15 hover:border-glacier hover:bg-glacier/5 transition-all flex items-center justify-between group">
            <span className="text-xs font-extrabold text-navy group-hover:text-glacier">Bill of Materials (BOM)</span>
            <ArrowUpRight className="w-4 h-4 text-navy/40 group-hover:text-glacier" />
          </Link>
          <Link href="/inventory" className="p-4 rounded-2xl border border-navy/15 hover:border-glacier hover:bg-glacier/5 transition-all flex items-center justify-between group">
            <span className="text-xs font-extrabold text-navy group-hover:text-glacier">Inventory & Resources</span>
            <ArrowUpRight className="w-4 h-4 text-navy/40 group-hover:text-glacier" />
          </Link>
        </div>
      </div>

      {/* Target Assignment Modal */}
      {selectedEmp && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 border border-navy/10">
            <h3 className="text-base font-extrabold text-navy mb-1">Set Monthly Target</h3>
            <p className="text-xs text-navy/60 mb-4">Assign monthly sales target (in ₹ cost) for {selectedEmp.fullName}.</p>

            <form onSubmit={handleAssignTarget} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                  Monthly Target Amount (₹) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  placeholder="e.g. 50000"
                  className="w-full p-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-black text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedEmp(null)}
                  className="px-4 py-2 bg-workspace text-navy font-bold text-xs rounded-xl border border-navy/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-md border border-lemon/60"
                >
                  Save Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Rate Fixing Modal */}
      {editingProduct && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 border border-navy/10">
            <h3 className="text-base font-extrabold text-navy mb-1">Fix Product Rate</h3>
            <p className="text-xs text-navy/60 mb-4">Update base selling price for {editingProduct.name}.</p>

            <form onSubmit={handleUpdatePrice} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                  Base Rate (₹) *
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  step="any"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                  placeholder="e.g. 250"
                  className="w-full p-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-black text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 bg-workspace text-navy font-bold text-xs rounded-xl border border-navy/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-md border border-lemon/60"
                >
                  Update Rate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Batch Rejection Modal */}
      {rejectingBatch && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 border border-navy/10">
            <h3 className="text-base font-extrabold text-navy mb-1">Reject Production Batch</h3>
            <p className="text-xs text-navy/60 mb-4">Provide a mandatory rejection reason for {rejectingBatch.batchNumber}.</p>

            <form onSubmit={handleRejectBatch} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                  Rejection Reason *
                </label>
                <textarea
                  required
                  rows={3}
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="e.g. Output quality failed density testing..."
                  className="w-full p-3 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectingBatch(null)}
                  className="px-4 py-2 bg-workspace text-navy font-bold text-xs rounded-xl border border-navy/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-md"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

