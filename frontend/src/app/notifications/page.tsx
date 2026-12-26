'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Check, Search, CheckCircle2 } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await apiRequest('/notifications');
      setNotifications(res.data.notifications || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await apiRequest(`/notifications/${id}/read`, { method: 'POST' });
      setSuccessMsg('Notification marked as read.');
      fetchNotifications();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update notification');
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <Bell className="w-3.5 h-3.5 text-navy" />
            <span>Real-time System Alerts & Events</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Notification Center</h1>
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

      {/* Notifications List */}
      <div className="space-y-3">
        {loading ? (
          <div className="bg-white p-8 rounded-2xl text-center text-navy/40 font-semibold">Loading notifications...</div>
        ) : notifications.length === 0 ? (
          <div className="bg-white p-8 rounded-2xl text-center text-navy/40 font-semibold">No notifications found.</div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              className={`p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                n.readStatus ? 'bg-white border-navy/10 text-navy/70' : 'bg-glacier/10 border-glacier/30 shadow-sm'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-lemon text-navy border border-lemon/60">
                    {n.category}
                  </span>
                  <h3 className="font-extrabold text-navy text-sm">{n.title}</h3>
                </div>
                <p className="text-xs text-navy/80 font-medium">{n.message}</p>
                <p className="text-[10px] text-navy/40 pt-1 font-mono">{new Date(n.createdAt).toLocaleString()}</p>
              </div>

              {!n.readStatus && (
                <button
                  onClick={() => handleMarkAsRead(n.id)}
                  className="px-3 py-1.5 bg-lemon hover:bg-lemon-hover text-navy rounded-xl font-extrabold text-xs inline-flex items-center gap-1 shadow-sm shrink-0 border border-lemon/60"
                >
                  <Check className="w-3 h-3 text-navy" /> Mark Read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

