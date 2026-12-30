'use client';

import React, { useState, useEffect } from 'react';
import { Package, Save, AlertCircle, Plus, X } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { getStoredUser } from '@/services/session';
import { generateDefaultCode, formatCodeInput } from '@/utils/codeGenerator';

interface AddProductModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export const AddProductModal: React.FC<AddProductModalProps> = ({ onClose, onSuccess }) => {
  const [categories, setCategories] = useState<any[]>([]);
  const [units, setUnits] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Inline category creation
  const [isOwner, setIsOwner] = useState(false);
  const [isCategoryCreatorOpen, setIsCategoryCreatorOpen] = useState(false);
  const [categoryDraft, setCategoryDraft] = useState({ name: '', code: '', codeEdited: false });
  const [categorySaving, setCategorySaving] = useState(false);
  const [categoryError, setCategoryError] = useState('');
  const [skuTouched, setSkuTouched] = useState(false);

  // Inline unit creation
  const [isUnitCreatorOpen, setIsUnitCreatorOpen] = useState(false);
  const [unitDraft, setUnitDraft] = useState({ name: '', symbol: '', category: 'Unit', conversionFactor: '1' });
  const [unitSaving, setUnitSaving] = useState(false);
  const [unitError, setUnitError] = useState('');

  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    categoryId: '',
    description: '',
    brandName: '',
    type: 'FINISHED_GOOD',
    baseUnitId: '',
    sizeOrWeight: '',
    packagingType: '',
    barcode: '',
    hsnCode: '',
    gstRate: '0',
    standardPrice: '0',
    minPrice: '0',
    costPrice: '0',
    minStockLevel: '10',
  });

  useEffect(() => {
    setIsOwner(getStoredUser()?.role === 'OWNER_ADMIN');

    const fetchDropdowns = async () => {
      try {
        const [catRes, unitRes] = await Promise.all([
          apiRequest('/product-categories'),
          apiRequest('/units'),
        ]);
        setCategories(catRes.data.categories || []);
        setUnits(unitRes.data.units || []);
        if (catRes.data.categories?.length > 0) {
          setFormData(prev => ({ ...prev, categoryId: catRes.data.categories[0].id }));
        }
        if (unitRes.data.units?.length > 0) {
          setFormData(prev => ({ ...prev, baseUnitId: unitRes.data.units[0].id }));
        }
      } catch (err: any) {
        setErrorMsg(err.message || 'Failed to load categories and units.');
      }
    };
    fetchDropdowns();
  }, []);

  const toCategoryCode = (name: string) =>
    name.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-+|-+$/g, '');

  const handleCreateCategory = async () => {
    const name = categoryDraft.name.trim();
    const code = categoryDraft.code.trim();
    if (!name || !code) {
      setCategoryError('Category name and code are required.');
      return;
    }

    setCategorySaving(true);
    setCategoryError('');
    try {
      const res = await apiRequest('/product-categories', {
        method: 'POST',
        body: JSON.stringify({ name, code }),
      });
      const created = res.data;
      const newCategory = { id: created.id || created._id, name: created.name, code: created.code };
      setCategories((prev) => [...prev, newCategory].sort((a, b) => a.name.localeCompare(b.name)));
      setFormData((prev) => ({ ...prev, categoryId: newCategory.id }));
      setCategoryDraft({ name: '', code: '', codeEdited: false });
      setIsCategoryCreatorOpen(false);
    } catch (err: any) {
      setCategoryError(err.message || 'Failed to create category');
    } finally {
      setCategorySaving(false);
    }
  };

  const handleCreateUnit = async () => {
    const name = unitDraft.name.trim();
    const symbol = unitDraft.symbol.trim();
    if (!name || !symbol) {
      setUnitError('Unit name and symbol are required.');
      return;
    }

    setUnitSaving(true);
    setUnitError('');
    try {
      const res = await apiRequest('/units', {
        method: 'POST',
        body: JSON.stringify({
          name,
          symbol,
          category: unitDraft.category,
          conversionFactor: unitDraft.conversionFactor || '1',
        }),
      });
      const created = res.data;
      const newUnit = { id: created.id || created._id, name: created.name, symbol: created.symbol };
      setUnits((prev) => [...prev, newUnit].sort((a, b) => a.name.localeCompare(b.name)));
      setFormData((prev) => ({ ...prev, baseUnitId: newUnit.id }));
      setUnitDraft({ name: '', symbol: '', category: 'Unit', conversionFactor: '1' });
      setIsUnitCreatorOpen(false);
    } catch (err: any) {
      setUnitError(err.message || 'Failed to create unit');
    } finally {
      setUnitSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (isCategoryCreatorOpen || isUnitCreatorOpen) {
      setErrorMsg('Finish creating the new category/unit (or cancel it) before saving the product.');
      return;
    }

    setLoading(true);

    try {
      await apiRequest('/products', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full p-5 sm:p-8 border border-navy/10 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute right-5 top-5 text-navy/40 hover:text-navy p-1 rounded-lg">
          <X className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3 pb-6 border-b border-navy/10 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-lemon text-navy border border-lemon/60 flex items-center justify-center font-extrabold shadow-md">
            <Package className="w-6 h-6 text-navy" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-navy">Create New Product Master</h1>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-700 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Product Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => {
                  const newName = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    name: newName,
                    sku: skuTouched ? prev.sku : generateDefaultCode(newName, 'PRD'),
                  }));
                }}
                placeholder="Herbal Bath Soap 100g"
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Product SKU / Code (Auto-Generated)</label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => {
                  setSkuTouched(true);
                  setFormData({ ...formData, sku: formatCodeInput(e.target.value) });
                }}
                placeholder="SOAP-HERB-100"
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-mono font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Category</label>
              <select
                required
                value={isCategoryCreatorOpen ? '__new__' : formData.categoryId}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '__new__') {
                    setCategoryError('');
                    setIsCategoryCreatorOpen(true);
                    return;
                  }
                  setIsCategoryCreatorOpen(false);
                  setFormData({ ...formData, categoryId: value });
                }}
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              >
                <option value="">Select Category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
                {isOwner && <option value="__new__">+ Add new category...</option>}
              </select>

              {isCategoryCreatorOpen && (
                <div className="mt-3 p-3 bg-glacier/10 border border-glacier/30 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold text-navy uppercase tracking-wider">New Category</span>
                    <button
                      type="button"
                      onClick={() => { setIsCategoryCreatorOpen(false); setCategoryError(''); }}
                      className="text-navy/40 hover:text-navy"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {categoryError && (
                    <p className="text-[10px] font-bold text-red-700 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" /> {categoryError}
                    </p>
                  )}

                  <input
                    type="text"
                    value={categoryDraft.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setCategoryDraft((prev) => ({
                        ...prev,
                        name,
                        code: prev.codeEdited ? prev.code : toCategoryCode(name),
                      }));
                    }}
                    placeholder="Category name e.g. Herbal Soaps"
                    className="w-full px-3 py-2 bg-white border border-navy/15 rounded-lg text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                  <input
                    type="text"
                    value={categoryDraft.code}
                    onChange={(e) => setCategoryDraft((prev) => ({ ...prev, code: e.target.value.toUpperCase(), codeEdited: true }))}
                    placeholder="Code e.g. CAT-HERBAL"
                    className="w-full px-3 py-2 bg-white border border-navy/15 rounded-lg text-xs font-mono font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => { setIsCategoryCreatorOpen(false); setCategoryError(''); }}
                      className="px-3 py-1.5 bg-white text-navy font-bold text-[11px] rounded-lg border border-navy/10"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleCreateCategory}
                      disabled={categorySaving}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-[11px] rounded-lg border border-lemon/60 disabled:opacity-50"
                    >
                      <Plus className="w-3 h-3" />
                      {categorySaving ? 'Creating...' : 'Create & Select'}
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Product Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              >
                <option value="FINISHED_GOOD">Finished Good</option>
                <option value="SEMI_FINISHED_GOOD">Semi-Finished Good</option>
                <option value="RAW_MATERIAL">Raw Material</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Base Unit</label>
              <select
                required
                value={isUnitCreatorOpen ? '__new__' : formData.baseUnitId}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '__new__') {
                    setUnitError('');
                    setIsUnitCreatorOpen(true);
                    return;
                  }
                  setIsUnitCreatorOpen(false);
                  setFormData({ ...formData, baseUnitId: value });
                }}
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              >
                <option value="">Select Unit</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>{u.name} ({u.symbol})</option>
                ))}
                {isOwner && <option value="__new__">+ Add new unit...</option>}
              </select>

              {isUnitCreatorOpen && (
                <div className="mt-3 p-3 bg-glacier/10 border border-glacier/30 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold text-navy uppercase tracking-wider">New Unit</span>
                    <button
                      type="button"
                      onClick={() => { setIsUnitCreatorOpen(false); setUnitError(''); }}
                      className="text-navy/40 hover:text-navy"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {unitError && (
                    <p className="text-[10px] font-bold text-red-700 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 shrink-0" /> {unitError}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={unitDraft.name}
                      onChange={(e) => setUnitDraft({ ...unitDraft, name: e.target.value })}
                      placeholder="Name e.g. Kilogram"
                      className="w-full px-3 py-2 bg-white border border-navy/15 rounded-lg text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                    />
                    <input
                      type="text"
                      value={unitDraft.symbol}
                      onChange={(e) => setUnitDraft({ ...unitDraft, symbol: e.target.value })}
                      placeholder="Symbol e.g. kg"
                      className="w-full px-3 py-2 bg-white border border-navy/15 rounded-lg text-xs font-mono font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={unitDraft.category}
                      onChange={(e) => setUnitDraft({ ...unitDraft, category: e.target.value })}
                      className="w-full px-3 py-2 bg-white border border-navy/15 rounded-lg text-xs font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                    >
                      <option value="Unit">Unit</option>
                      <option value="Mass">Mass</option>
                      <option value="Volume">Volume</option>
                      <option value="Length">Length</option>
                      <option value="Time">Time</option>
                    </select>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      value={unitDraft.conversionFactor}
                      onChange={(e) => setUnitDraft({ ...unitDraft, conversionFactor: e.target.value })}
                      placeholder="Conversion factor"
                      className="w-full px-3 py-2 bg-white border border-navy/15 rounded-lg text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                    />
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => { setIsUnitCreatorOpen(false); setUnitError(''); }}
                      className="px-3 py-1.5 bg-white text-navy font-bold text-[11px] rounded-lg border border-navy/10"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleCreateUnit}
                      disabled={unitSaving}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-[11px] rounded-lg border border-lemon/60 disabled:opacity-50"
                    >
                      <Plus className="w-3 h-3" />
                      {unitSaving ? 'Creating...' : 'Create & Select'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Standard Selling Price ($)</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.standardPrice}
                onChange={(e) => setFormData({ ...formData, standardPrice: e.target.value })}
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Minimum Price ($)</label>
              <input
                type="number"
                step="0.01"
                value={formData.minPrice}
                onChange={(e) => setFormData({ ...formData, minPrice: e.target.value })}
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-navy uppercase tracking-wider mb-2">Cost Price ($)</label>
              <input
                type="number"
                step="0.01"
                value={formData.costPrice}
                onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Product formulation and quality specifications..."
              className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
            />
          </div>

          <div className="flex items-center justify-end gap-4 pt-6 border-t border-navy/10">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg flex items-center gap-2 border border-lemon/60"
            >
              <Save className="w-4 h-4 text-navy" />
              <span>{loading ? 'Creating...' : 'Save Product Master'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
