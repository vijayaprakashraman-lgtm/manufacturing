'use client';

import React, { useEffect, useState } from 'react';
import { History, Search, Shield, User, Clock } from 'lucide-react';
import { apiRequest } from '@/services/api';

export default function SuperAdminAuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      let url = '/super-admin/audit-logs?limit=50';
      if (search) url += `&search=${encodeURIComponent(search)}`;

      const res = await apiRequest(url);
      setLogs(res.data.logs || []);
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, [search]);

  return (
    <div className="space-y-6 max-w-full overflow-hidden">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-navy/10 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-navy tracking-tight">System Audit & Security Logs</h1>
          <p className="text-xs text-navy/60 font-medium mt-1">
            Complete audit trail of all Super Admin actions, business creations, branch-limit updates, and security events.
          </p>
        </div>

        <div className="relative w-full sm:w-80 shrink-0">
          <Search className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search action or entity..."
            className="w-full pl-10 pr-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs text-navy placeholder:text-navy/40 focus:outline-none focus:ring-2 focus:ring-glacier/30 font-semibold"
          />
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm border border-navy/10">
        {loading ? (
          <div className="p-12 text-center text-xs font-bold text-navy/40">Loading system audit logs...</div>
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-xs font-bold text-navy/40">No audit logs found.</div>
        ) : (
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <div className="inline-block min-w-full align-middle px-4 sm:px-0">
              <table className="w-full text-left text-xs min-w-[700px]">
                <thead>
                  <tr className="border-b border-navy/10 text-navy/60 font-extrabold uppercase tracking-wider bg-workspace">
                    <th className="p-3 sm:p-3.5 rounded-l-xl">Action</th>
                    <th className="p-3 sm:p-3.5">User</th>
                    <th className="p-3 sm:p-3.5">Entity</th>
                    <th className="p-3 sm:p-3.5">Details</th>
                    <th className="p-3 sm:p-3.5">IP Address</th>
                    <th className="p-3 sm:p-3.5 rounded-r-xl">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy/5 font-semibold text-navy">
                  {logs.map((log) => (
                    <tr key={log.id || log._id} className="hover:bg-workspace/60 transition-colors">
                      <td className="p-3 sm:p-3.5">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-navy/5 text-navy border border-navy/10">
                          {log.action}
                        </span>
                      </td>
                      <td className="p-3 sm:p-3.5">
                        <div>{log.userId?.fullName || 'System / Super Admin'}</div>
                        <div className="text-[10px] text-navy/50">{log.userId?.email || 'System'}</div>
                      </td>
                      <td className="p-3 sm:p-3.5">
                        <span className="font-bold text-navy">{log.entity}</span>
                      </td>
                      <td className="p-3 sm:p-3.5 max-w-xs truncate text-navy/80">{log.details || 'N/A'}</td>
                      <td className="p-3 sm:p-3.5 font-mono text-[11px] text-navy/60">{log.ipAddress || '127.0.0.1'}</td>
                      <td className="p-3 sm:p-3.5 text-navy/60 font-medium">
                        {log.createdAt ? new Date(log.createdAt).toLocaleString() : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
