'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Package, Plus, Search, Tag, Ruler, Eye, ArrowRight, CheckCircle2, PlayCircle, X, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { AddProductModal } from '@/components/products/AddProductModal';
import { ProductCategoriesModal } from '@/components/products/ProductCategoriesModal';

interface Product {
  id: string;
  sku: string;
  name: string;
  type: string;
  standardPrice: number;
  status: string;
  category?: { name: string };
  baseUnit?: { symbol: string };
  _count?: { variants: number };
}

const getEmployeeLocationId = (emp: any): string => {
  const loc = emp?.locationId;
  if (!loc) return '';
  if (typeof loc === 'string') return loc;
  return loc.id || loc._id || '';
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Make Production modal
  const [producingProduct, setProducingProduct] = useState<Product | null>(null);
  const [workers, setWorkers] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [produceForm, setProduceForm] = useState({ targetQuantity: '100', assignedWorkerId: '', locationId: '' });
  const [produceLoading, setProduceLoading] = useState(false);
  const [produceError, setProduceError] = useState('');

  // Modals state
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isCategoriesModalOpen, setIsCategoriesModalOpen] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams();
      query.append('limit', '500');
      if (search) query.append('search', search);

      const res = await apiRequest(`/products?${query.toString()}`);
      const rawProds = res.data.products || [];
      const mapped = rawProds.map((p: any) => ({
        ...p,
        id: p.id || p._id,
      }));
      setProducts(mapped);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search]);

  const openProduceModal = async (product: Product) => {
    setProducingProduct(product);
    setProduceError('');
    setSuccessMsg('');
    setWorkers([]);
    setProduceForm({ targetQuantity: '100', assignedWorkerId: '', locationId: '' });

    try {
      const [workerRes, locRes] = await Promise.all([
        apiRequest('/employees?category=PRODUCTION_WORKER&limit=500'),
        apiRequest('/locations'),
      ]);

      const workerList = workerRes.data.employees || [];
      const locationList = locRes.data.locations || [];

      setWorkers(workerList);
      setLocations(locationList);

      setProduceForm({
        targetQuantity: '100',
        assignedWorkerId: workerList[0]?.id || '',
        locationId: getEmployeeLocationId(workerList[0]) || locationList[0]?.id || '',
      });
    } catch (err: any) {
      setProduceError(err.message || 'Failed to load production options');
    }
  };

  const handleMakeProduction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!producingProduct) return;


    if (!produceForm.locationId) {
      setProduceError('No production location found for the selected employee.');
      return;
    }

    setProduceLoading(true);
    setProduceError('');
    const workerName = workers.find((w) => w.id === produceForm.assignedWorkerId)?.fullName;

    try {
      // 1. Create the production plan (with the assigned employee)
      const planRes = await apiRequest('/production/plans', {
        method: 'POST',
        body: JSON.stringify({
          locationId: produceForm.locationId,
          productId: producingProduct.id,

          targetQuantity: produceForm.targetQuantity,
          assignedWorkerId: produceForm.assignedWorkerId || undefined,
        }),
      });
      const planId = planRes.data?.id || planRes.data?._id;

      // 2. Schedule it: creates the production order + execution batch
      const orderRes = await apiRequest(`/production/plans/${planId}/convert-order`, {
        method: 'POST',
        body: JSON.stringify({}),
      });

      // 3. Start the batch so the employee can work on it right away
      const batch = orderRes.data?.batch;
      const batchId = batch?.id || batch?._id;
      if (batchId) {
        await apiRequest(`/execution/batches/${batchId}/start`, { method: 'POST' });
      }

      setSuccessMsg(
        `Production started for ${producingProduct.name} (${produceForm.targetQuantity} units)${workerName ? ` - assigned to ${workerName}` : ''}. The employee can now submit the output from their workspace.`
      );
      setProducingProduct(null);
      setTimeout(() => setSuccessMsg(''), 7000);
    } catch (err: any) {
      setProduceError(err.message || 'Failed to start production');
    } finally {
      setProduceLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <Package className="w-3.5 h-3.5 text-navy" />
            <span>Product Master & Catalog</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Products & Packaging</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsCategoriesModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-workspace text-navy font-extrabold text-xs rounded-xl hover:bg-glacier/15 transition-colors border border-navy/10"
          >
            <Tag className="w-4 h-4 text-glacier" />
            <span>Categories</span>
          </button>
          <button
            onClick={() => setIsAddProductModalOpen(true)}
            className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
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

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-navy/10">
        <div className="relative w-full">
          <Search className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search products by SKU, name, or brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
          />
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[780px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Product SKU / Name</th>
              <th className="py-4 px-6">Category</th>
              <th className="py-4 px-6">Type</th>
              <th className="py-4 px-6">Base Unit</th>
              <th className="py-4 px-6">Standard Price</th>
              <th className="py-4 px-6">Variants</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={7} className="py-8 text-center text-navy/40 font-semibold">Loading products...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={7} className="py-8 text-center text-navy/40 font-semibold">No products found.</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6">
                    <p className="font-extrabold text-navy">{p.name}</p>
                    <p className="text-[11px] text-navy/50 font-mono">{p.sku}</p>
                  </td>
                  <td className="py-4 px-6 text-navy/80">{p.category?.name || 'Uncategorized'}</td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-glacier/20 text-navy">
                      {p.type.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-navy/80">{p.baseUnit?.symbol || 'pcs'}</td>
                  <td className="py-4 px-6 font-extrabold text-navy">₹{Number(p.standardPrice).toFixed(2)}</td>
                  <td className="py-4 px-6 font-bold text-glacier">{p._count?.variants || 0} Variants</td>
                  <td className="py-4 px-6 text-right">
                    <div className="inline-flex items-center justify-end gap-2">
                      <button
                        onClick={() => openProduceModal(p)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-lemon hover:bg-lemon-hover text-navy rounded-lg text-[11px] font-extrabold transition-colors border border-lemon/60 shadow-sm"
                        title="Start production for this product"
                      >
                        <PlayCircle className="w-3.5 h-3.5" /> Make Production
                      </button>
                      {p.id || (p as any)._id ? (
                        <Link
                          href={`/products/${p.id || (p as any)._id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-glacier/15 text-navy hover:bg-glacier hover:text-navy rounded-lg text-[11px] font-bold transition-colors border border-glacier/30"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </Link>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-navy/5 text-navy/40">
                          <Eye className="w-3.5 h-3.5" /> Unavailable
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Make Production Modal */}
      {producingProduct && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-2xl max-w-md w-full p-5 sm:p-8 border border-navy/10 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 sm:pb-4 border-b border-navy/10 mb-4 sm:mb-6">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-navy">Make Production</h2>
                <p className="text-[11px] text-navy/50 font-medium">{producingProduct.name} · {producingProduct.sku}</p>
              </div>
              <button onClick={() => setProducingProduct(null)} className="text-navy/40 hover:text-navy p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            {produceError && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-bold flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{produceError}</span>
              </div>
            )}

            <form onSubmit={handleMakeProduction} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Assigned Employee *</label>
                <select
                  required
                  value={produceForm.assignedWorkerId}
                  onChange={(e) => {
                    const workerId = e.target.value;
                    const worker = workers.find((w) => w.id === workerId);
                    setProduceForm((prev) => ({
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
                {workers.length === 0 && (
                  <p className="text-[10px] font-bold text-amber-700 mt-1">No Production Workers found. Add one in Employees first.</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Target Quantity *</label>
                <input
                  type="number"
                  required
                  min="1"
                  step="any"
                  value={produceForm.targetQuantity}
                  onChange={(e) => setProduceForm({ ...produceForm, targetQuantity: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>



              <div className="p-3 rounded-xl bg-workspace border border-navy/10 text-[11px] font-semibold text-navy/70">
                Production at: <strong className="text-navy">{locations.find((l) => l.id === produceForm.locationId)?.name || 'Not set'}</strong>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button
                  type="button"
                  onClick={() => setProducingProduct(null)}
                  className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={produceLoading || workers.length === 0}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60 disabled:opacity-50"
                >
                  <PlayCircle className="w-4 h-4" />
                  {produceLoading ? 'Starting...' : 'Start Production'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAddProductModalOpen && (
        <AddProductModal
          onClose={() => setIsAddProductModalOpen(false)}
          onSuccess={() => fetchProducts()}
        />
      )}

      {isCategoriesModalOpen && (
        <ProductCategoriesModal
          onClose={() => setIsCategoriesModalOpen(false)}
        />
      )}
    </div>
  );
}

