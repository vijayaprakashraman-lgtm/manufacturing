'use client';

import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, Plus, Search, CheckCircle2, X } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function WhatsAppMessagesPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [formData, setFormData] = useState({
    recipientNumber: '+919876543210',
    templateName: 'order_confirmation',
    messageBody: 'Dear Customer, your Villzone order #ORD-2025-001 has been confirmed and scheduled for delivery.',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [mRes, cRes, tRes] = await Promise.all([
        apiRequest('/whatsapp/messages'),
        apiRequest('/whatsapp/contacts'),
        apiRequest('/whatsapp/templates'),
      ]);

      setMessages(mRes.data.messages || []);
      setContacts(cRes.data.contacts || []);
      setTemplates(tRes.data.templates || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch WhatsApp messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openWhatsAppChat = (number: string, text: string) => {
    const digits = String(number || '').replace(/\D/g, '');
    const phone = digits.length === 10 ? `91${digits}` : digits;
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    const opened = window.open(url, '_blank');
    if (!opened) window.location.href = url;
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      const res = await apiRequest('/whatsapp/messages/send', {
        method: 'POST',
        body: JSON.stringify(formData),
      });

      if (res.data?.status === 'SENT') {
        setSuccessMsg('WhatsApp message sent successfully.');
      } else {
        setSuccessMsg('Message saved. Opening WhatsApp with your message pre-filled - press Send there to deliver it.');
        openWhatsAppChat(formData.recipientNumber, formData.messageBody);
      }

      setIsModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 6000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to send WhatsApp message');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <MessageSquare className="w-3.5 h-3.5 text-navy" />
            <span>Official WhatsApp Business API</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">WhatsApp Messaging Center</h1>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60"
        >
          <Send className="w-4 h-4" />
          <span>Send New Message</span>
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

      {/* Messages Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Provider Reference</th>
              <th className="py-4 px-6">Recipient Number</th>
              <th className="py-4 px-6">Template Name</th>
              <th className="py-4 px-6">Message Body</th>
              <th className="py-4 px-6 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">Loading WhatsApp messages...</td></tr>
            ) : messages.length === 0 ? (
              <tr><td colSpan={5} className="py-8 text-center text-navy/40 font-semibold">No WhatsApp messages sent yet.</td></tr>
            ) : (
              messages.map((m) => (
                <tr key={m.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6 font-extrabold text-navy font-mono">{m.providerRef || 'N/A'}</td>
                  <td className="py-4 px-6 font-mono text-navy/80">{m.recipientNumber}</td>
                  <td className="py-4 px-6 font-bold text-navy">{m.templateName}</td>
                  <td className="py-4 px-6 text-navy/70 max-w-xs truncate">{m.messageBody}</td>
                  <td className="py-4 px-6 text-right">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">{m.status}</span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Send Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-navy/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 border border-navy/10">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-navy">Send WhatsApp Message</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-navy/40 hover:text-navy"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSendMessage} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Recipient Mobile Number</label>
                <input
                  type="text"
                  required
                  list="whatsapp-contact-list"
                  value={formData.recipientNumber}
                  onChange={(e) => setFormData({ ...formData, recipientNumber: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-mono font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
                <datalist id="whatsapp-contact-list">
                  {contacts.map((contact) => (
                    <option key={contact.id} value={contact.mobileNumber}>{contact.entityName}</option>
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Template Name</label>
                <input
                  type="text"
                  required
                  list="whatsapp-template-list"
                  value={formData.templateName}
                  onChange={(e) => {
                    const templateName = e.target.value;
                    const template = templates.find((t) => t.templateName === templateName);
                    setFormData((prev) => ({
                      ...prev,
                      templateName,
                      ...(template ? { messageBody: template.bodyText } : {}),
                    }));
                  }}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
                <datalist id="whatsapp-template-list">
                  {templates.map((template) => (
                    <option key={template.id} value={template.templateName}>{template.category}</option>
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Message Body</label>
                <textarea
                  rows={3}
                  required
                  value={formData.messageBody}
                  onChange={(e) => setFormData({ ...formData, messageBody: e.target.value })}
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60">Send via WhatsApp API</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

