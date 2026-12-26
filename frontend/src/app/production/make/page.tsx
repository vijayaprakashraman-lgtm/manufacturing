'use client';

import React, { useEffect, useState } from 'react';
import { PlayCircle, Search, CheckCircle2, History, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { MakeProductionModal } from '@/components/production/MakeProductionModal';

interface Product {
  id: string;
  sku: string;
  name: string;
  category?: { name: string } | null;
  standardPrice?: number;
}

interface Batch {
  id: string;
  batchNumber: string;
  plannedQuantity: number;
  actualQuantity?: number;
  status: string;
  createdAt?: string;
  productId?: { name: string } | null;
  supervisorId?: { fullName: string } | null;
}

export default function MakeProductionPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams();
      query.append('limit', '500');
      if (search) query.append('search', search);

      const [productRes, batchRes] = await Promise.all([
        apiRequest(`/products?${query.toString()}`),
        apiRequest('/execution/batches?limit=500'),
      ]);

      setProducts((productRes.data.products || []).map((p: any) => ({ ...p, id: p.id || p._id })));
      setBatches((batchRes.data.batches || []).map((b: any) => ({ ...b, id: b.id || b._id })));
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load production data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <PlayCircle className="w-3.5 h-3.5 text-navy" />
            <span>Shop Floor Production</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Make Production</h1>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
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

      {/* Available products */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        <div className="p-6 pb-0">
          <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
            <PlayCircle className="w-4 h-4 text-glacier" />
            <span>Available Products ({products.length})</span>
          </h2>
        </div>
        <table className="w-full text-left border-collapse min-w-[640px] mt-4">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Product SKU / Name</th>
              <th className="py-4 px-6">Category</th>
              <th className="py-4 px-6">Standard Rate</th>
              <th className="py-4 px-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={4} className="py-8 text-center text-navy/40 font-semibold">Loading products...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={4} className="py-8 text-center text-navy/40 font-semibold">No products found. Add a product first.</td></tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6">
                    <p className="font-extrabold text-navy">{product.name}</p>
                    <p className="text-[11px] text-navy/50 font-mono">{product.sku}</p>
                  </td>
                  <td className="py-4 px-6 text-navy/80">{product.category?.name || 'Uncategorized'}</td>
                  <td className="py-4 px-6 font-extrabold text-navy">₹{Number(product.standardPrice || 0).toFixed(2)}</td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => { setSuccessMsg(''); setSelectedProduct(product); }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-lemon hover:bg-lemon-hover text-navy rounded-lg text-[11px] font-extrabold transition-colors border border-lemon/60 shadow-sm"
                    >
                      <PlayCircle className="w-3.5 h-3.5" /> Make Production
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Production history */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        <div className="p-6 pb-0 flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
            <History className="w-4 h-4 text-glacier" />
            <span>Production History ({batches.length})</span>
          </h2>
        </div>
        <table className="w-full text-left border-collapse min-w-[840px] mt-4">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Batch #</th>
              <th className="py-4 px-6">Product</th>
              <th className="py-4 px-6">Assigned To</th>
              <th className="py-4 px-6">Target Qty</th>
              <th className="py-4 px-6">Actual Qty</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={7} className="py-8 text-center text-navy/40 font-semibold">Loading production history...</td></tr>
            ) : batches.length === 0 ? (
              <tr><td colSpan={7} className="py-8 text-center text-navy/40 font-semibold">No production batches yet.</td></tr>
            ) : (
              batches.map((batch) => (
                <tr key={batch.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6 font-mono font-extrabold text-navy">{batch.batchNumber}</td>
                  <td className="py-4 px-6 font-bold text-navy">{batch.productId?.name || 'N/A'}</td>
                  <td className="py-4 px-6 text-navy/80">{batch.supervisorId?.fullName || 'Unassigned'}</td>
                  <td className="py-4 px-6 font-extrabold text-glacier">{batch.plannedQuantity}</td>
                  <td className="py-4 px-6 font-bold text-navy/80">{batch.actualQuantity ?? '-'}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                      batch.status === 'COMPLETED' || batch.status === 'APPROVED'
                        ? 'bg-emerald-100 text-emerald-800'
                        : batch.status === 'REJECTED'
                        ? 'bg-red-100 text-red-800'
                        : batch.status === 'SUBMITTED_FOR_REVIEW'
                        ? 'bg-lemon/40 text-navy border border-lemon/60'
                        : batch.status === 'IN_PROGRESS' || batch.status === 'MATERIAL_ISSUED'
                        ? 'bg-glacier/20 text-navy'
                        : 'bg-workspace text-navy/70 border border-navy/10'
                    }`}>
                      {String(batch.status || '').replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-navy/60 font-mono text-[11px]">
                    {batch.createdAt ? new Date(batch.createdAt).toLocaleDateString() : '-'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {selectedProduct && (
        <MakeProductionModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onStarted={(message) => {
            setSuccessMsg(message);
            fetchData();
            setTimeout(() => setSuccessMsg(''), 7000);
          }}
        />
      )}
    </div>
  );
}
