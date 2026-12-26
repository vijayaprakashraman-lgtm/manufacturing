'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Package, ArrowLeft, Tag, Ruler, DollarSign, History, Plus, CheckCircle2, X } from 'lucide-react';
import { apiRequest } from '@/services/api';

interface ProductDetail {
  id: string;
  sku: string;
  name: string;
  description?: string;
  type: string;
  standardPrice: number;
  minPrice: number;
  costPrice: number;
  status: string;
  category?: { name: string; code: string };
  baseUnit?: { name: string; symbol: string };
  variants: any[];
  priceHistories: any[];
}

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [isVariantModalOpen, setIsVariantModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [variantForm, setVariantForm] = useState({
    sku: '',
    variantName: '',
    sellingPrice: '',
    minSellingPrice: '',
  });

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const res = await apiRequest(`/products/${id}`);
      setProduct(res.data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch product details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchProduct();
  }, [id]);

  const handleCreateVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await apiRequest(`/products/${id}/variants`, {
        method: 'POST',
        body: JSON.stringify(variantForm),
      });
      setSuccessMsg('Variant added successfully.');
      setIsVariantModalOpen(false);
      setVariantForm({ sku: '', variantName: '', sellingPrice: '', minSellingPrice: '' });
      fetchProduct();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create variant');
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-navy/50 font-semibold">Loading product details...</div>;
  }

  if (!product) {
    return <div className="p-8 text-center text-red-600 font-bold">Product not found.</div>;
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <button
        onClick={() => router.push('/products')}
        className="flex items-center gap-2 text-xs font-bold text-glacier hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Product List</span>
      </button>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-navy via-navy to-navy-light rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-white/10">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-lemon text-navy flex items-center justify-center font-extrabold text-2xl shadow-2xl shrink-0 border border-navy/20">
            <Package className="w-10 h-10 text-navy" />
          </div>
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-lemon text-navy text-xs font-extrabold mb-2 border border-lemon/60 shadow-sm">
              <Tag className="w-3.5 h-3.5 text-navy" />
              <span>{product.category?.name || 'Uncategorized'}</span>
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white">{product.name}</h1>
            <p className="text-white/80 text-xs mt-1 font-medium">SKU: <strong className="text-white font-mono">{product.sku}</strong> | Type: <span className="text-lemon font-bold">{product.type.replace('_', ' ')}</span></p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs text-white/70 uppercase tracking-wider font-extrabold">Standard Price</p>
          <p className="text-3xl font-extrabold text-lemon">₹{Number(product.standardPrice).toFixed(2)}</p>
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

      {/* Grid: Details & Pricing */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-navy/10 space-y-6">
          <h2 className="text-base font-extrabold text-navy pb-3 border-b border-navy/10">Product Specification</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Base Unit</h3>
              <p className="text-sm font-semibold text-navy/90">{product.baseUnit?.name || 'Piece'} ({product.baseUnit?.symbol || 'pcs'})</p>
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Minimum Price</h3>
              <p className="text-sm font-semibold text-navy/90">₹{Number(product.minPrice).toFixed(2)}</p>
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Production Cost</h3>
              <p className="text-sm font-semibold text-navy/90">₹{Number(product.costPrice).toFixed(2)}</p>
            </div>
            <div>
              <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Status</h3>
              <p className="text-sm font-extrabold text-emerald-700">{product.status}</p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Description</h3>
            <p className="text-sm text-navy/80 font-medium">{product.description || 'No description provided.'}</p>
          </div>
        </div>

        {/* Variants Section */}
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-navy/10 space-y-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-navy/10 mb-4">
              <h2 className="text-base font-extrabold text-navy">Packaging Variants</h2>
              <button
                onClick={() => setIsVariantModalOpen(true)}
                className="w-8 h-8 rounded-xl bg-lemon text-navy flex items-center justify-center shadow-md hover:bg-lemon-hover transition-all border border-lemon/60"
                aria-label="Add variant"
              >
                <Plus className="w-4 h-4 text-navy" />
              </button>
            </div>

            <div className="space-y-3">
              {product.variants.length === 0 ? (
                <p className="text-xs text-navy/40 text-center py-4 font-medium">No variants configured.</p>
              ) : (
                product.variants.map((v) => (
                  <div key={v.id} className="p-3 rounded-xl bg-workspace border border-navy/10 flex items-center justify-between">
                    <div>
                      <p className="font-extrabold text-navy text-xs">{v.variantName}</p>
                      <p className="text-[10px] text-navy/50 font-mono">{v.sku}</p>
                    </div>
                    <span className="font-extrabold text-navy text-xs">₹{Number(v.sellingPrice).toFixed(2)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Price History */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-navy/10 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-navy/10">
          <History className="w-5 h-5 text-glacier" />
          <h2 className="text-base font-extrabold text-navy">Price History Audit Trail</h2>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-3 px-4">Date / Time</th>
              <th className="py-3 px-4">Previous Price</th>
              <th className="py-3 px-4">New Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {product.priceHistories.length === 0 ? (
              <tr><td colSpan={3} className="py-6 text-center text-navy/40 font-semibold">No price changes recorded.</td></tr>
            ) : (
              product.priceHistories.map((ph) => (
                <tr key={ph.id}>
                  <td className="py-3 px-4 text-navy/80">{new Date(ph.createdAt).toLocaleString()}</td>
                  <td className="py-3 px-4 text-navy/60">₹{Number(ph.oldPrice).toFixed(2)}</td>
                  <td className="py-3 px-4 font-extrabold text-navy">₹{Number(ph.newPrice).toFixed(2)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Variant Modal */}
      {isVariantModalOpen && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border border-navy/10">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-navy">Add Packaging Variant</h2>
              <button onClick={() => setIsVariantModalOpen(false)} className="text-navy/40 hover:text-navy"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreateVariant} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Variant Name</label>
                <input
                  type="text"
                  required
                  value={variantForm.variantName}
                  onChange={(e) => setVariantForm({ ...variantForm, variantName: e.target.value })}
                  placeholder="500g Packet"
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Variant SKU</label>
                <input
                  type="text"
                  required
                  value={variantForm.sku}
                  onChange={(e) => setVariantForm({ ...variantForm, sku: e.target.value })}
                  placeholder="SOAP-HERB-500G"
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-mono font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Selling Price (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={variantForm.sellingPrice}
                  onChange={(e) => setVariantForm({ ...variantForm, sellingPrice: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsVariantModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Save Variant</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

