'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Package, Tag, Plus, Search, Eye } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { AddProductModal } from '@/components/products/AddProductModal';
import { ProductCategoriesModal } from '@/components/products/ProductCategoriesModal';

interface Category {
  id: string;
  name: string;
  code: string;
  description?: string;
}

interface Product {
  id: string;
  sku: string;
  name: string;
  type: string;
  standardPrice: number;
  category?: { id?: string; _id?: string; name: string } | null;
  baseUnit?: { symbol?: string } | null;
  _count?: { variants: number };
}

export default function ProductionProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [search, setSearch] = useState('');

  // Modals state
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isCategoriesModalOpen, setIsCategoriesModalOpen] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams();
      query.append('limit', '500');
      if (search) query.append('search', search);

      const [productRes, categoryRes] = await Promise.all([
        apiRequest(`/products?${query.toString()}`),
        apiRequest('/product-categories'),
      ]);

      setProducts(
        (productRes.data.products || []).map((p: any) => ({ ...p, id: p.id || p._id }))
      );
      setCategories(
        (categoryRes.data.categories || []).map((c: any) => ({ ...c, id: c.id || c._id }))
      );
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load products and categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search]);

  const productCountForCategory = (categoryId: string) =>
    products.filter((p) => (p.category?.id || p.category?._id) === categoryId).length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <Package className="w-3.5 h-3.5 text-navy" />
            <span>Production Catalog</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Products & Categories</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsCategoriesModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-workspace text-navy font-extrabold text-xs rounded-xl hover:bg-glacier/15 transition-colors border border-navy/10"
          >
            <Plus className="w-4 h-4 text-glacier" />
            <span>Add Category</span>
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

      {/* Categories */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
            <Tag className="w-4 h-4 text-glacier" />
            <span>Categories ({categories.length})</span>
          </h2>
          <Link href="/products/categories" className="text-xs font-extrabold text-glacier hover:underline">
            Manage
          </Link>
        </div>

        {loading ? (
          <p className="text-xs text-navy/40 font-semibold py-4 text-center">Loading categories...</p>
        ) : categories.length === 0 ? (
          <p className="text-xs text-navy/40 font-semibold py-4 text-center">
            No categories yet. Use “Add Category” to create one.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map((category) => (
              <div key={category.id} className="p-4 rounded-2xl bg-workspace border border-navy/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-extrabold text-navy text-xs truncate">{category.name}</p>
                  <p className="text-[10px] text-navy/50 font-mono">{category.code}</p>
                </div>
                <span className="text-[10px] font-extrabold text-glacier bg-glacier/15 px-2.5 py-1 rounded-full shrink-0">
                  {productCountForCategory(category.id)} Products
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Products */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[720px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Product SKU / Name</th>
              <th className="py-4 px-6">Category</th>
              <th className="py-4 px-6">Type</th>
              <th className="py-4 px-6">Base Unit</th>
              <th className="py-4 px-6">Standard Price</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">Loading products...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">No products found.</td></tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6">
                    <p className="font-extrabold text-navy">{product.name}</p>
                    <p className="text-[11px] text-navy/50 font-mono">{product.sku}</p>
                  </td>
                  <td className="py-4 px-6 text-navy/80">{product.category?.name || 'Uncategorized'}</td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-glacier/20 text-navy">
                      {String(product.type || '').replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-navy/80">{product.baseUnit?.symbol || 'pcs'}</td>
                  <td className="py-4 px-6 font-extrabold text-navy">₹{Number(product.standardPrice || 0).toFixed(2)}</td>
                  <td className="py-4 px-6 text-right">
                    <Link
                      href={`/products/${product.id}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-glacier/15 text-navy hover:bg-glacier hover:text-navy rounded-lg text-[11px] font-bold transition-colors border border-glacier/30"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isAddProductModalOpen && (
        <AddProductModal
          onClose={() => setIsAddProductModalOpen(false)}
          onSuccess={() => fetchData()}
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
