'use client';

import React, { useState, useEffect } from 'react';
import { FolderOpen, Upload, Search, CheckCircle2, Download, Eye, X } from 'lucide-react';
import { API_BASE_URL, apiRequest } from '@/services/api';

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<{ url: string; mimeType: string; title: string } | null>(null);

  const [formData, setFormData] = useState({
    title: 'ISO 9001 Quality Certificate',
    category: 'QUALITY',
    locationId: '',
    classification: 'COMPANY_WIDE',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [dRes, lRes] = await Promise.all([
        apiRequest('/documents'),
        apiRequest('/locations'),
      ]);

      setDocuments(dRes.data.documents || []);
      setLocations(lRes.data.locations || []);
      if (lRes.data.locations?.length > 0) setFormData(prev => ({ ...prev, locationId: lRes.data.locations[0].id }));
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch documents');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const readFileAsDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read the selected file'));
      reader.readAsDataURL(file);
    });

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedFile) {
      setErrorMsg('Choose a file to upload.');
      return;
    }

    try {
      const fileData = await readFileAsDataUrl(selectedFile);
      await apiRequest('/documents/upload', {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          fileName: selectedFile.name,
          mimeType: selectedFile.type || 'application/octet-stream',
          fileData,
        }),
      });
      setSuccessMsg('Document uploaded and stored securely.');
      setIsModalOpen(false);
      setSelectedFile(null);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to upload document');
    }
  };

  const fetchDocumentBlob = async (doc: any) => {
    const token = localStorage.getItem('accessToken');
    const response = await fetch(`${API_BASE_URL}/documents/${doc.id}/download`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => null);
      throw new Error(payload?.error?.message || 'Download failed');
    }

    return response.blob();
  };

  const handleDownload = async (doc: any) => {
    try {
      setErrorMsg('');
      const blob = await fetchDocumentBlob(doc);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = doc.title || 'document';
      link.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to download document');
    }
  };

  const handleView = async (doc: any) => {
    const mimeType = String(doc.mimeType || '');
    const canPreview = /^(application\/pdf|image\/|text\/)/.test(mimeType);
    if (!canPreview) {
      // Word/Excel/other binary types can't be shown inline - download instead.
      handleDownload(doc);
      return;
    }

    try {
      setErrorMsg('');
      const blob = await fetchDocumentBlob(doc);
      // Re-wrap the blob so the browser renders it (PDF/text) instead of downloading it.
      const previewBlob = new Blob([blob], { type: mimeType || blob.type });
      setPreview({ url: URL.createObjectURL(previewBlob), mimeType: mimeType || blob.type, title: doc.title });
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to open document');
    }
  };

  const closePreview = () => {
    if (preview?.url) URL.revokeObjectURL(preview.url);
    setPreview(null);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <FolderOpen className="w-3.5 h-3.5 text-navy" />
            <span>Secure Enterprise Repository</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Documents Center</h1>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
        >
          <Upload className="w-4 h-4" />
          <span>Upload Document</span>
        </button>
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

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Document Number</th>
              <th className="py-4 px-6">Title</th>
              <th className="py-4 px-6">Category</th>
              <th className="py-4 px-6">Classification</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">Loading documents...</td></tr>
            ) : documents.length === 0 ? (
              <tr><td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">No documents uploaded.</td></tr>
            ) : (
              documents.map((doc) => (
                <tr key={doc.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6 font-extrabold text-navy font-mono">{doc.documentNumber}</td>
                  <td className="py-4 px-6 font-bold text-navy">{doc.title}</td>
                  <td className="py-4 px-6 text-navy/80">{doc.category}</td>
                  <td className="py-4 px-6 font-extrabold text-glacier">{String(doc.classification).replace('_', ' ')}</td>
                  <td className="py-4 px-6">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">{doc.status}</span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        onClick={() => handleView(doc)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-lemon/40 text-navy hover:bg-lemon rounded-lg text-[11px] font-extrabold transition-colors border border-lemon/60"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                      <button
                        onClick={() => handleDownload(doc)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-glacier/15 text-navy hover:bg-glacier rounded-lg text-[11px] font-bold transition-colors border border-glacier/30"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Upload Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-navy/10">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-navy">Upload Document</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-navy/40 hover:text-navy"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleUpload} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Document Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">File *</label>
                <input
                  type="file"
                  required
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy file:mr-3 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:bg-glacier/20 file:text-navy file:font-bold"
                />
                <p className="text-[10px] font-medium text-navy/40 mt-1">PDF, images or documents up to 10 MB.</p>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  <option value="QUALITY">Quality Certificate</option>
                  <option value="COMPLIANCE">Compliance / Legal</option>
                  <option value="MANUFACTURING">Manufacturing SOP</option>
                  <option value="GENERAL">General</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Access Classification</label>
                <select
                  value={formData.classification}
                  onChange={(e) => setFormData({ ...formData, classification: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  <option value="COMPANY_WIDE">Company Wide</option>
                  <option value="LOCATION_RESTRICTED">Location Restricted</option>
                  <option value="CONFIDENTIAL">Confidential</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Upload Securely</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* In-app document preview */}
      {preview && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col border border-navy/10 overflow-hidden">
            <div className="flex items-center justify-between px-5 py-3 border-b border-navy/10 shrink-0">
              <p className="text-sm font-extrabold text-navy truncate">{preview.title}</p>
              <button onClick={closePreview} className="text-navy/40 hover:text-navy p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 bg-workspace overflow-auto">
              {preview.mimeType.startsWith('image/') ? (
                <img src={preview.url} alt={preview.title} className="max-w-full h-auto mx-auto p-4" />
              ) : (
                <iframe src={preview.url} title={preview.title} className="w-full h-full min-h-[70vh]" />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

