'use client';

import React, { useEffect, useState } from 'react';
import { BarChart3, Download, Factory, Target, Users, MapPin, AlertCircle } from 'lucide-react';
import { apiRequest } from '@/services/api';

const money = (value: any) => `₹${Number(value || 0).toLocaleString()}`;

function MarketingPerformance() {
  const [data, setData] = useState<any>(null);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [overviewRes, locationRes] = await Promise.all([
        apiRequest('/marketing/overview'),
        apiRequest('/locations'),
      ]);
      setData(overviewRes.data);
      setLocations(locationRes.data.locations || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load marketing report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const employees = data?.employees || [];
  const totals = data?.totals || {};
  const rows = employeeFilter ? employees.filter((employee: any) => employee.id === employeeFilter) : employees;

  const locationName = (locationId: string) =>
    locations.find((location) => location.id === locationId)?.name || 'Unassigned';

  const exportReport = () => {
    const header = ['Employee', 'Code', 'Location', 'Prospects', 'Converted', 'Visits', 'Reports', 'Planned Visits', 'Completed Visits', 'Orders Generated', 'Monthly Target', 'Achieved Target'];
    const csvRows = rows.map((row: any) => [
      row.fullName,
      row.employeeCode,
      locationName(row.locationId),
      row.prospects,
      row.convertedProspects,
      row.visits,
      row.reports,
      row.plannedVisits,
      row.completedVisits,
      row.ordersGenerated,
      row.monthlyTarget,
      row.achievedTarget,
    ]);

    const csv = [header, ...csvRows]
      .map((row: any[]) => row.map((value: any) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `marketing-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <BarChart3 className="w-3.5 h-3.5 text-navy" />
            <span>Marketing Performance</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Overall Marketing Report</h1>
        </div>
        <button
          onClick={exportReport}
          disabled={loading || rows.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-glacier/15 hover:bg-glacier text-navy font-extrabold text-xs rounded-xl border border-glacier/30 transition-colors disabled:opacity-50"
        >
          <Download className="w-4 h-4" /> Export (CSV / Excel)
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Totals */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-navy/10 shadow-sm">
          <p className="text-[10px] font-extrabold text-navy/50 uppercase tracking-wider">Prospects</p>
          <p className="text-xl font-black text-navy mt-1">{totals.prospects || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-navy/10 shadow-sm">
          <p className="text-[10px] font-extrabold text-navy/50 uppercase tracking-wider">Converted</p>
          <p className="text-xl font-black text-emerald-700 mt-1">{totals.convertedProspects || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-navy/10 shadow-sm">
          <p className="text-[10px] font-extrabold text-navy/50 uppercase tracking-wider">Visits</p>
          <p className="text-xl font-black text-navy mt-1">{totals.visits || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-navy/10 shadow-sm">
          <p className="text-[10px] font-extrabold text-navy/50 uppercase tracking-wider">Orders</p>
          <p className="text-xl font-black text-glacier mt-1">{totals.ordersGenerated || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-navy/10 shadow-sm">
          <p className="text-[10px] font-extrabold text-navy/50 uppercase tracking-wider">Target / Achieved</p>
          <p className="text-sm font-black text-navy mt-1">{money(totals.monthlyTarget)} <span className="text-navy/40">/</span> <span className="text-emerald-700">{money(totals.achievedTarget)}</span></p>
        </div>
      </div>

      {/* Filter */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-navy/10 flex flex-col sm:flex-row sm:items-center gap-3">
        <span className="text-xs font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
          <Users className="w-4 h-4 text-glacier" /> Marketing Employee
        </span>
        <select
          value={employeeFilter}
          onChange={(e) => setEmployeeFilter(e.target.value)}
          className="px-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30 sm:ml-auto"
        >
          <option value="">All Marketing Employees</option>
          {employees.map((employee: any) => (
            <option key={employee.id} value={employee.id}>{employee.fullName} ({employee.employeeCode})</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[980px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Employee</th>
              <th className="py-4 px-6">Location</th>
              <th className="py-4 px-6">Prospects</th>
              <th className="py-4 px-6">Converted</th>
              <th className="py-4 px-6">Visits</th>
              <th className="py-4 px-6">Reports</th>
              <th className="py-4 px-6">Planned / Done</th>
              <th className="py-4 px-6">Orders</th>
              <th className="py-4 px-6">Target / Achieved</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={9} className="py-8 text-center text-navy/40 font-semibold">Loading marketing report...</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={9} className="py-8 text-center text-navy/40 font-semibold">No Marketing Employees found.</td></tr>
            ) : (
              rows.map((row: any) => (
                <tr key={row.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6">
                    <p className="font-extrabold text-navy">{row.fullName}</p>
                    <p className="text-[10px] text-navy/50 font-mono">{row.employeeCode}</p>
                  </td>
                  <td className="py-4 px-6 text-navy/80">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-glacier" />
                      {locationName(row.locationId)}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-extrabold text-navy">{row.prospects}</td>
                  <td className="py-4 px-6 font-extrabold text-emerald-700">{row.convertedProspects}</td>
                  <td className="py-4 px-6 font-extrabold text-navy">{row.visits}</td>
                  <td className="py-4 px-6 font-bold text-navy/70">{row.reports}</td>
                  <td className="py-4 px-6 font-bold text-navy/70">{row.plannedVisits} / <span className="text-glacier">{row.completedVisits}</span></td>
                  <td className="py-4 px-6 font-extrabold text-glacier">{row.ordersGenerated}</td>
                  <td className="py-4 px-6">
                    <span className="inline-flex items-center gap-1 font-extrabold text-navy">
                      <Target className="w-3.5 h-3.5 text-navy/40" />
                      {money(row.monthlyTarget)} / <span className="text-emerald-700">{money(row.achievedTarget)}</span>
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ProductionPerformance() {
  const [data, setData] = useState<any>(null);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [employeeFilter, setEmployeeFilter] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [overviewRes, locationRes] = await Promise.all([
        apiRequest('/production/overview'),
        apiRequest('/locations'),
      ]);
      setData(overviewRes.data);
      setLocations(locationRes.data.locations || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to load production report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const employees = data?.employees || [];
  const totals = data?.totals || {};
  const rows = employeeFilter ? employees.filter((employee: any) => employee.id === employeeFilter) : employees;

  const locationName = (locationId: string) =>
    locations.find((location) => location.id === locationId)?.name || 'Unassigned';

  const exportReport = () => {
    const header = ['Employee', 'Code', 'Location', 'Plans', 'Target Qty', 'Output Reports', 'Output Qty', 'Wastage Reports', 'Wastage Qty', 'Teams'];
    const csvRows = rows.map((row: any) => [
      row.fullName,
      row.employeeCode,
      locationName(row.locationId),
      row.plans,
      row.targetQuantity,
      row.outputReports,
      row.outputQuantity,
      row.wastageReports,
      row.wastageQuantity,
      row.teams,
    ]);

    const csv = [header, ...csvRows]
      .map((row: any[]) => row.map((value: any) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `production-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <Factory className="w-3.5 h-3.5 text-navy" />
            <span>Production Performance</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Overall Production Report</h1>
        </div>
        <button
          onClick={exportReport}
          disabled={loading || rows.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-glacier/15 hover:bg-glacier text-navy font-extrabold text-xs rounded-xl border border-glacier/30 transition-colors disabled:opacity-50"
        >
          <Download className="w-4 h-4" /> Export (CSV / Excel)
        </button>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-navy/10 shadow-sm">
          <p className="text-[10px] font-extrabold text-navy/50 uppercase tracking-wider">Assigned Plans</p>
          <p className="text-xl font-black text-navy mt-1">{totals.plans || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-navy/10 shadow-sm">
          <p className="text-[10px] font-extrabold text-navy/50 uppercase tracking-wider">Target Qty</p>
          <p className="text-xl font-black text-glacier mt-1">{totals.targetQuantity || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-navy/10 shadow-sm">
          <p className="text-[10px] font-extrabold text-navy/50 uppercase tracking-wider">Output Reported</p>
          <p className="text-xl font-black text-emerald-700 mt-1">{totals.outputQuantity || 0}</p>
          <p className="text-[10px] text-navy/40 font-semibold">{totals.outputReports || 0} reports</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-navy/10 shadow-sm">
          <p className="text-[10px] font-extrabold text-navy/50 uppercase tracking-wider">Wastage</p>
          <p className="text-xl font-black text-red-700 mt-1">{totals.wastageQuantity || 0}</p>
          <p className="text-[10px] text-navy/40 font-semibold">{totals.wastageReports || 0} reports</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl shadow-sm border border-navy/10 flex flex-col sm:flex-row sm:items-center gap-3">
        <span className="text-xs font-extrabold text-navy uppercase tracking-wider flex items-center gap-2">
          <Users className="w-4 h-4 text-glacier" /> Production Employee
        </span>
        <select
          value={employeeFilter}
          onChange={(e) => setEmployeeFilter(e.target.value)}
          className="px-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30 sm:ml-auto"
        >
          <option value="">All Production Employees</option>
          {employees.map((employee: any) => (
            <option key={employee.id} value={employee.id}>{employee.fullName} ({employee.employeeCode})</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[900px]">
          <thead>
            <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
              <th className="py-4 px-6">Employee</th>
              <th className="py-4 px-6">Location</th>
              <th className="py-4 px-6">Plans</th>
              <th className="py-4 px-6">Target Qty</th>
              <th className="py-4 px-6">Output Reports</th>
              <th className="py-4 px-6">Output Qty</th>
              <th className="py-4 px-6">Wastage</th>
              <th className="py-4 px-6">Teams</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-navy/10 text-xs font-medium">
            {loading ? (
              <tr><td colSpan={8} className="py-8 text-center text-navy/40 font-semibold">Loading production report...</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={8} className="py-8 text-center text-navy/40 font-semibold">No Production Employees found.</td></tr>
            ) : (
              rows.map((row: any) => (
                <tr key={row.id} className="hover:bg-glacier/5 transition-colors">
                  <td className="py-4 px-6">
                    <p className="font-extrabold text-navy">{row.fullName}</p>
                    <p className="text-[10px] text-navy/50 font-mono">{row.employeeCode}</p>
                  </td>
                  <td className="py-4 px-6 text-navy/80">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-glacier" />
                      {locationName(row.locationId)}
                    </span>
                  </td>
                  <td className="py-4 px-6 font-extrabold text-navy">{row.plans}</td>
                  <td className="py-4 px-6 font-extrabold text-glacier">{row.targetQuantity}</td>
                  <td className="py-4 px-6 font-bold text-navy/70">{row.outputReports}</td>
                  <td className="py-4 px-6 font-extrabold text-emerald-700">{row.outputQuantity}</td>
                  <td className="py-4 px-6 font-bold text-red-700">{row.wastageQuantity}</td>
                  <td className="py-4 px-6 font-bold text-navy/70">{row.teams}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function OverallReportPage() {
  const [reportType, setReportType] = useState<'marketing' | 'production'>('marketing');

  return (
    <div className="space-y-8">
      {/* Choose which report to view */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-navy/10 flex flex-col sm:flex-row sm:items-center gap-3">
        <span className="text-xs font-extrabold text-navy uppercase tracking-wider">Choose Report</span>
        <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
          <button
            onClick={() => setReportType('marketing')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all border ${
              reportType === 'marketing'
                ? 'bg-lemon text-navy border-lemon/60 shadow-sm'
                : 'bg-workspace text-navy/70 border-navy/10 hover:bg-glacier/10 hover:text-navy'
            }`}
          >
            <BarChart3 className="w-4 h-4" /> Marketing Performance
          </button>
          <button
            onClick={() => setReportType('production')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all border ${
              reportType === 'production'
                ? 'bg-lemon text-navy border-lemon/60 shadow-sm'
                : 'bg-workspace text-navy/70 border-navy/10 hover:bg-glacier/10 hover:text-navy'
            }`}
          >
            <Factory className="w-4 h-4" /> Production Performance
          </button>
        </div>
      </div>

      {reportType === 'marketing' ? <MarketingPerformance /> : <ProductionPerformance />}
    </div>
  );
}
