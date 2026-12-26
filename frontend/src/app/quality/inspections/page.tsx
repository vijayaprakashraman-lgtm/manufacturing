'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { CheckCircle, Plus, Search, CheckCircle2, XCircle, AlertOctagon, X, Check, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function QualityInspectionsPage() {
  const [inspections, setInspections] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    stage: 'RAW_MATERIAL',
    templateId: '',
    locationId: '',
    sampleQuantity: '50',
    notes: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [inspRes, tRes, lRes] = await Promise.all([
        apiRequest('/quality/inspections'),
        apiRequest('/quality/templates'),
        apiRequest('/locations'),
      ]);

      setInspections(inspRes.data.inspections || []);
      setTemplates(tRes.data.templates || []);
      setLocations(lRes.data.locations || []);

      if (tRes.data.templates?.length > 0) setFormData(prev => ({ ...prev, templateId: tRes.data.templates[0].id }));
      if (lRes.data.locations?.length > 0) setFormData(prev => ({ ...prev, locationId: lRes.data.locations[0].id }));
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch quality inspections');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await apiRequest('/quality/inspections', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setSuccessMsg('Inspection record created and placed on quality hold.');
      setIsModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to create inspection');
    }
  };

  const handleApproveInspection = async (id: string, outcome: string) => {
    try {
      await apiRequest(`/quality/inspections/${id}/approve`, {
        method: 'POST',
        body: JSON.stringify({ outcome }),
      });
      setSuccessMsg(`Inspection reviewed with outcome: ${outcome}`);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to review inspection');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <CheckCircle className="w-3.5 h-3.5 text-navy" />
            <span>Inspection & Verification Standards</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Quality Control Inspections</h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/quality/non-conformances"
            className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-700 font-bold text-xs rounded-xl hover:bg-red-100 transition-colors border border-red-200"
          >
            <AlertOctagon className="w-4 h-4" />
            <span>Non-Conformances (CAPA)</span>
          </Link>
          <button
            onClick={() => {
              setErrorMsg('');
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
          >
            <Plus className="w-4 h-4" />
            <span>New Inspection</span>
          </button>
        </div>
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

      {/* Inspections Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-hidden">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Inspection # / Stage</th>
              <th className="py-4 px-6">Template</th>
              <th className="py-4 px-6">Location</th>
              <th className="py-4 px-6">Outcome</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">Loading inspections...</td></tr>
            ) : inspections.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">No quality inspections recorded yet.</td></tr>
            ) : (
              inspections.map((insp) => (
                <tr key={insp.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6">
                    <p className="font-extrabold text-navy font-mono">{insp.inspectionNumber}</p>
                    <p className="text-[11px] text-navy/50">{insp.stage.replace('_', ' ')}</p>
                  </td>
                  <td className="py-4 px-6 font-bold text-navy">{insp.template?.templateName}</td>
                  <td className="py-4 px-6 text-navy/80">{insp.location?.name}</td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                      insp.outcome === 'PASS' ? 'bg-emerald-100 text-emerald-800' :
                      insp.outcome === 'FAIL' ? 'bg-red-100 text-red-800' : 'bg-lemon/40 text-navy'
                    }`}>
                      {insp.outcome}
                    </span>
                  </td>
                  <td className="py-4 px-6">
                    <span className="font-bold text-navy">{insp.status}</span>
                  </td>
                  <td className="py-4 px-6 text-right space-x-2">
                    {insp.status === 'SUBMITTED' && (
                      <>
                        <button
                          onClick={() => handleApproveInspection(insp.id, 'PASS')}
                          className="px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg font-bold inline-flex items-center gap-1"
                        >
                          <Check className="w-3 h-3" /> Pass
                        </button>
                        <button
                          onClick={() => handleApproveInspection(insp.id, 'FAIL')}
                          className="px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg font-bold inline-flex items-center gap-1"
                        >
                          <XCircle className="w-3 h-3" /> Fail
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-navy/10">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-navy">Create Quality Inspection</h2>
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
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Inspection Stage</label>
                <select
                  value={formData.stage}
                  onChange={(e) => setFormData({ ...formData, stage: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  <option value="RAW_MATERIAL">Incoming Raw Material</option>
                  <option value="IN_PROCESS">In-Process Manufacturing</option>
                  <option value="FINISHED_GOODS">Finished Goods</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Inspection Template</label>
                <select
                  required
                  value={formData.templateId}
                  onChange={(e) => setFormData({ ...formData, templateId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  <option value="">Select Template</option>
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>{t.templateName} ({t.inspectionStage})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Inspection Location</label>
                <select
                  required
                  value={formData.locationId}
                  onChange={(e) => setFormData({ ...formData, locationId: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type.replace('_', ' ')})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Sample Quantity</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={formData.sampleQuantity}
                  onChange={(e) => setFormData({ ...formData, sampleQuantity: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Submit for QC Hold</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

