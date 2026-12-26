'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { FileSpreadsheet, ArrowLeft, Save, Plus, Trash2, AlertCircle, X } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { getStoredUser } from '@/services/session';

const BOM_DRAFT_KEY = 'villzone.bomDraft';

const getMaterialUnitId = (material: any): string => {
  const unit = material?.baseUnitId;
  if (!unit) return '';
  if (typeof unit === 'string') return unit;
  return unit.id || unit._id || '';
};

const toMaterialCode = (name: string) =>
  `RM-${name.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`;

const createInitialFormData = () => ({
  bomName: '',
  productId: '',
  outputQuantity: '100',
  outputUnitId: '',
  batchSize: '100',
  notes: '',
  items: [
    { rawMaterialId: '', requiredQuantity: '50', unitId: '', wastagePercentage: '0', notes: '' },
  ],
});

export default function AddBOMPage() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [units, setUnits] = useState<any[]>([]);
  const [rawMaterials, setRawMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Inline raw material creation
  const [isOwner, setIsOwner] = useState(false);
  const [materialCreatorIndex, setMaterialCreatorIndex] = useState<number | null>(null);
  const [materialDraft, setMaterialDraft] = useState({ name: '', materialCode: '', baseUnitId: '', codeEdited: false });
  const [materialSaving, setMaterialSaving] = useState(false);
  const [materialError, setMaterialError] = useState('');

  // Unsaved draft persistence
  const [draftRestored, setDraftRestored] = useState(false);
  const restoredRef = useRef(false);

  const [formData, setFormData] = useState(createInitialFormData);

  // Restore an unsaved draft so a refresh doesn't wipe the form.
  useEffect(() => {
    setIsOwner(getStoredUser()?.role === 'OWNER_ADMIN');

    try {
      const saved = localStorage.getItem(BOM_DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          setFormData((prev) => ({
            ...prev,
            ...parsed,
            items: Array.isArray(parsed.items) && parsed.items.length ? parsed.items : prev.items,
          }));
          setDraftRestored(true);
        }
      }
    } catch {
      // ignore corrupt drafts
    }
    restoredRef.current = true;
  }, []);

  // Persist every edit.
  useEffect(() => {
    if (!restoredRef.current) return;
    try {
      localStorage.setItem(BOM_DRAFT_KEY, JSON.stringify(formData));
    } catch {
      // storage unavailable
    }
  }, [formData]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, unitRes, rmRes] = await Promise.all([
          apiRequest('/products?limit=500'),
          apiRequest('/units'),
          apiRequest('/raw-materials?limit=500'),
        ]);

        const productList = prodRes.data.products || [];
        const unitList = unitRes.data.units || [];
        const materialList = rmRes.data.rawMaterials || [];

        setProducts(productList);
        setUnits(unitList);
        setRawMaterials(materialList);

        // Only fill empty fields so a restored draft is never overwritten.
        setFormData((prev) => ({
          ...prev,
          productId: prev.productId || productList[0]?.id || '',
          outputUnitId: prev.outputUnitId || unitList[0]?.id || '',
          items: prev.items.map((item) => ({
            ...item,
            rawMaterialId: item.rawMaterialId || materialList[0]?.id || '',
            unitId: item.unitId || getMaterialUnitId(materialList[0]) || unitList[0]?.id || '',
          })),
        }));
      } catch (err: any) {
        setErrorMsg(err.message || 'Failed to load products, units or raw materials.');
      }
    };
    fetchData();
  }, []);

  const unitSymbol = (unitId: string) => units.find((u) => u.id === unitId)?.symbol || '';

  const addItemRow = () => {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        { rawMaterialId: rawMaterials[0]?.id || '', requiredQuantity: '10', unitId: getMaterialUnitId(rawMaterials[0]) || units[0]?.id || '', wastagePercentage: '0', notes: '' },
      ],
    });
  }

  const removeItemRow = (index: number) => {
    const updated = formData.items.filter((_, i) => i !== index);
    setFormData({ ...formData, items: updated });
  };

  const handleCreateMaterial = async (index: number) => {
    const name = materialDraft.name.trim();
    const materialCode = materialDraft.materialCode.trim();
    const baseUnitId = materialDraft.baseUnitId;

    if (!name || !materialCode || !baseUnitId) {
      setMaterialError('Name, code and base unit are required.');
      return;
    }

    setMaterialSaving(true);
    setMaterialError('');
    try {
      const res = await apiRequest('/raw-materials', {
        method: 'POST',
        body: JSON.stringify({ name, materialCode, baseUnitId }),
      });
      const created = res.data;
      const newMaterial = { ...created, id: created.id || created._id };

      setRawMaterials((prev) => [...prev, newMaterial].sort((a, b) => String(a.name).localeCompare(String(b.name))));
      setFormData((prev) => {
        const items = [...prev.items];
        items[index] = { ...items[index], rawMaterialId: newMaterial.id, unitId: baseUnitId };
        return { ...prev, items };
      });
      setMaterialDraft({ name: '', materialCode: '', baseUnitId: '', codeEdited: false });
      setMaterialCreatorIndex(null);
    } catch (err: any) {
      setMaterialError(err.message || 'Failed to create raw material');
    } finally {
      setMaterialSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (materialCreatorIndex !== null) {
      setErrorMsg('Finish adding the new material (or cancel it) before saving the BOM.');
      return;
    }

    setLoading(true);

    try {
      await apiRequest('/boms', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      localStorage.removeItem(BOM_DRAFT_KEY);
      router.push('/boms');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create BOM draft');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto">
      <button
        onClick={() => router.push('/boms')}
        className="flex items-center gap-2 text-xs font-bold text-glacier hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to BOM List</span>
      </button>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-navy/10">
        <div className="flex items-center gap-3 pb-6 border-b border-navy/10 mb-8">
          <div className="w-12 h-12 rounded-2xl bg-lemon text-navy flex items-center justify-center font-extrabold shadow-lg border border-lemon/60">
            <FileSpreadsheet className="w-6 h-6 text-navy" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-navy">Create Bill of Materials (BOM) Draft</h1>
          </div>
        </div>

        {draftRestored && (
          <div className="mb-6 p-3.5 rounded-xl bg-glacier/10 border border-glacier/30 text-navy text-xs font-semibold flex items-center justify-between gap-3">
            <span>Unsaved draft restored from your last visit.</span>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem(BOM_DRAFT_KEY);
                setDraftRestored(false);
                setFormData(createInitialFormData());
              }}
              className="px-3 py-1.5 bg-white text-navy rounded-lg border border-navy/10 font-bold text-[11px] shrink-0"
            >
              Discard Draft
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-700 text-xs font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">BOM Recipe Name</label>
              <input
                type="text"
                required
                value={formData.bomName}
                onChange={(e) => setFormData({ ...formData, bomName: e.target.value })}
                placeholder="Detergent Powder 1kg Standard Recipe"
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Finished Product</label>
              <select
                required
                value={formData.productId}
                onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              >
                <option value="">Select Finished Product</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Output Yield Quantity</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.outputQuantity}
                onChange={(e) => setFormData({ ...formData, outputQuantity: e.target.value })}
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              />
            </div>
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Output Unit</label>
              <select
                required
                value={formData.outputUnitId}
                onChange={(e) => setFormData({ ...formData, outputUnitId: e.target.value })}
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              >
                <option value="">Select Unit</option>
                {units.map((u) => (
                  <option key={u.id} value={u.id}>{u.name} ({u.symbol})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-2">Standard Batch Size</label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.batchSize}
                onChange={(e) => setFormData({ ...formData, batchSize: e.target.value })}
                className="w-full px-4 py-3 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
              />
            </div>
          </div>

          {/* Raw Material Items */}
          <div className="space-y-4 pt-4 border-t border-navy/10">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-navy">Raw Material Ingredients & Packaging</h3>
              <button
                type="button"
                onClick={addItemRow}
                className="px-3 py-1.5 bg-glacier/15 text-navy hover:bg-glacier hover:text-navy rounded-lg text-xs font-bold transition-colors flex items-center gap-1 border border-glacier/30"
              >
                <Plus className="w-3.5 h-3.5" /> Add Material Row
              </button>
            </div>

            {formData.items.map((item, index) => (
              <div key={index} className="p-4 rounded-2xl bg-workspace border border-navy/10 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
                <div className="md:col-span-5">
                  <label className="block text-[10px] font-extrabold text-navy/60 uppercase mb-1">
                    Raw Material {unitSymbol(item.unitId) && <span className="text-navy/40">({unitSymbol(item.unitId)})</span>}
                  </label>
                  <select
                    required
                    value={materialCreatorIndex === index ? '__new__' : item.rawMaterialId}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value === '__new__') {
                        setMaterialError('');
                        setMaterialDraft({ name: '', materialCode: '', baseUnitId: units[0]?.id || '', codeEdited: false });
                        setMaterialCreatorIndex(index);
                        return;
                      }
                      setMaterialCreatorIndex(null);
                      const selectedMaterial = rawMaterials.find((rm) => rm.id === value);
                      const updated = [...formData.items];
                      updated[index] = {
                        ...updated[index],
                        rawMaterialId: value,
                        unitId: getMaterialUnitId(selectedMaterial) || updated[index].unitId,
                      };
                      setFormData({ ...formData, items: updated });
                    }}
                    className="w-full px-3 py-2 bg-white border border-navy/15 rounded-xl text-xs font-bold text-navy"
                  >
                    <option value="">Select Material</option>
                    {rawMaterials.map((rm) => (
                      <option key={rm.id} value={rm.id}>{rm.name} ({rm.materialCode})</option>
                    ))}
                    {isOwner && <option value="__new__">+ Add new material...</option>}
                  </select>

                  {materialCreatorIndex === index && (
                    <div className="mt-2 p-2.5 bg-glacier/10 border border-glacier/30 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold text-navy uppercase tracking-wider">New Raw Material</span>
                        <button
                          type="button"
                          onClick={() => { setMaterialCreatorIndex(null); setMaterialError(''); }}
                          className="text-navy/40 hover:text-navy"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {materialError && (
                        <p className="text-[10px] font-bold text-red-700 flex items-center gap-1">
                          <AlertCircle className="w-3 h-3 shrink-0" /> {materialError}
                        </p>
                      )}

                      <input
                        type="text"
                        value={materialDraft.name}
                        onChange={(e) => {
                          const name = e.target.value;
                          setMaterialDraft((prev) => ({
                            ...prev,
                            name,
                            materialCode: prev.codeEdited ? prev.materialCode : toMaterialCode(name),
                          }));
                        }}
                        placeholder="Material name e.g. LABSA"
                        className="w-full px-3 py-2 bg-white border border-navy/15 rounded-lg text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={materialDraft.materialCode}
                          onChange={(e) => setMaterialDraft((prev) => ({ ...prev, materialCode: e.target.value.toUpperCase(), codeEdited: true }))}
                          placeholder="Code e.g. RM-LABSA"
                          className="w-full px-3 py-2 bg-white border border-navy/15 rounded-lg text-xs font-mono font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                        />
                        <select
                          value={materialDraft.baseUnitId}
                          onChange={(e) => setMaterialDraft((prev) => ({ ...prev, baseUnitId: e.target.value }))}
                          className="w-full px-3 py-2 bg-white border border-navy/15 rounded-lg text-xs font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                        >
                          <option value="">Base Unit</option>
                          {units.map((u) => (
                            <option key={u.id} value={u.id}>{u.symbol}</option>
                          ))}
                        </select>
                      </div>

                      {units.length === 0 && (
                        <p className="text-[10px] font-bold text-amber-700">No units available - add one from Products → Add Product first.</p>
                      )}

                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => { setMaterialCreatorIndex(null); setMaterialError(''); }}
                          className="px-3 py-1.5 bg-white text-navy font-bold text-[11px] rounded-lg border border-navy/10"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCreateMaterial(index)}
                          disabled={materialSaving}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-[11px] rounded-lg border border-lemon/60 disabled:opacity-50"
                        >
                          <Plus className="w-3 h-3" />
                          {materialSaving ? 'Creating...' : 'Create & Select'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="md:col-span-3">
                  <label className="block text-[10px] font-extrabold text-navy/60 uppercase mb-1">Required Qty</label>
                  <input
                    type="number"
                    step="0.0001"
                    required
                    value={item.requiredQuantity}
                    onChange={(e) => {
                      const updated = [...formData.items];
                      updated[index].requiredQuantity = e.target.value;
                      setFormData({ ...formData, items: updated });
                    }}
                    className="w-full px-3 py-2 bg-white border border-navy/15 rounded-xl text-xs font-extrabold text-navy"
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-[10px] font-extrabold text-navy/60 uppercase mb-1">Wastage %</label>
                  <input
                    type="number"
                    step="0.01"
                    value={item.wastagePercentage}
                    onChange={(e) => {
                      const updated = [...formData.items];
                      updated[index].wastagePercentage = e.target.value;
                      setFormData({ ...formData, items: updated });
                    }}
                    className="w-full px-3 py-2 bg-white border border-navy/15 rounded-xl text-xs font-semibold text-navy"
                  />
                </div>

                <div className="md:col-span-1 text-right pt-4">
                  {formData.items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItemRow(index)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-end gap-4 pt-6 border-t border-navy/10">
            <button
              type="button"
              onClick={() => { localStorage.removeItem(BOM_DRAFT_KEY); router.push('/boms'); }}
              className="px-6 py-3 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg flex items-center gap-2 border border-lemon/60"
            >
              <Save className="w-4 h-4" />
              <span>{loading ? 'Saving...' : 'Save BOM Draft'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

