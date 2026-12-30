'use client';

import React, { useState, useEffect } from 'react';
import { Tag, Plus, Search, CheckCircle2, XCircle, X, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { generateDefaultCode, formatCodeInput } from '@/utils/codeGenerator';

interface Category {
  id: string;
  name: string;
  code: string;
  description?: string;
  isActive: boolean;
  _count?: { products: number };
}

interface ProductCategoriesModalProps {
  onClose: () => void;
}

export const ProductCategoriesModal: React.FC<ProductCategoriesModalProps> = ({ onClose }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [codeTouched, setCodeTouched] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    description: '',
  });

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams();
      if (search) query.append('search', search);

      const res = await apiRequest(`/product-categories?${query.toString()}`);
      setCategories(res.data.categories);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await apiRequest('/product-categories', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setSuccessMsg('Category created successfully.');
      setIsModalOpen(false);
      setFormData({ name: '', code: '', description: '' });
      fetchCategories();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create category');
    }
  };

  return (
    <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-workspace rounded-3xl shadow-2xl max-w-5xl w-full p-5 sm:p-8 border border-navy/10 relative max-h-[90vh] overflow-y-auto space-y-6">
        <button onClick={onClose} className="absolute right-5 top-5 text-navy/40 hover:text-navy p-1 rounded-lg">
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10 mt-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
              <Tag className="w-3.5 h-3.5 text-navy" />
              <span>Product Taxonomy</span>
            </div>
            <h1 className="text-2xl font-extrabold text-navy tracking-tight">Product Categories</h1>
          </div>
          <button
            onClick={() => {
              setErrorMsg('');
              setCodeTouched(false);
              setFormData({ name: '', code: '', description: '' });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
          >
            <Plus className="w-4 h-4" />
            <span>Add Category</span>
          </button>
        </div>

        {successMsg && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {!isModalOpen && errorMsg && (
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
              placeholder="Search categories by name or code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
                <th className="py-4 px-6">Category Name / Code</th>
                <th className="py-4 px-6">Description</th>
                <th className="py-4 px-6">Products Count</th>
                <th className="py-4 px-6">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10 text-xs font-medium">
              {loading ? (
                <tr><td colSpan={4} className="py-8 text-center text-navy/40 font-semibold">Loading categories...</td></tr>
              ) : categories.length === 0 ? (
                <tr><td colSpan={4} className="py-8 text-center text-navy/40 font-semibold">No categories found.</td></tr>
              ) : (
                categories.map((c) => (
                  <tr key={c.id} className="hover:bg-glacier/5 transition-colors">
                    <td className="py-4 px-6">
                      <p className="font-extrabold text-navy">{c.name}</p>
                      <p className="text-[11px] text-navy/50 font-mono">{c.code}</p>
                    </td>
                    <td className="py-4 px-6 text-navy/80">{c.description || 'No description'}</td>
                    <td className="py-4 px-6 font-bold text-glacier">{c._count?.products || 0} Products</td>
                    <td className="py-4 px-6">
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> Active
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Add Modal */}
        {isModalOpen && (
          <div className="absolute inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 rounded-3xl">
            <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 border border-navy/10">
              <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
                <h2 className="text-lg font-extrabold text-navy">Create Product Category</h2>
                <button onClick={() => { setErrorMsg(''); setIsModalOpen(false); }} className="text-navy/40 hover:text-navy"><X className="w-5 h-5" /></button>
              </div>

              {errorMsg && (
                <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>{errorMsg}</span>
                </div>
              )}
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Category Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => {
                      const newName = e.target.value;
                      setFormData((prev) => ({
                        ...prev,
                        name: newName,
                        code: codeTouched ? prev.code : generateDefaultCode(newName, 'CAT'),
                      }));
                    }}
                    placeholder="Liquid Chemicals"
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Category Code (Auto-Generated)</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => {
                      setCodeTouched(true);
                      setFormData({ ...formData, code: formatCodeInput(e.target.value) });
                    }}
                    placeholder="CAT-LIQ-01"
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Description</label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                  <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Create Category</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
