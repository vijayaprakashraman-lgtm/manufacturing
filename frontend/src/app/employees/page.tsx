'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  UserPlus,
  Search,
  MapPin,
  CheckCircle2,
  XCircle,
  Filter,
  ShieldAlert,
  Building2,
  Eye,
  Edit,
  Lock,
  X,
  AlertCircle,
  EyeOff,
  History,
  FileText
} from 'lucide-react';
import { apiRequest } from '@/services/api';
import { validatePersonName, validateMobile, validateEmail, validatePassword } from '@/utils/validation';

interface Employee {
  id: string;
  employeeId: string;
  fullName: string;
  phoneNumber?: string;
  email?: string;
  category: string;
  status: string;
  dateOfJoining: string;
  designation?: string;
  locationId?: string;
  location?: { id: string; name: string; code: string };
  userId?: string;
  user?: { id: string; email: string; role: string; username?: string };
}

interface Summary {
  total: number;
  active: number;
  inactive: number;
  categories: {
    productionWorkers: number;
    marketingEmployees: number;
    branchManagers: number;
    otherStaff: number;
  };
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isHistoryModalOpen, setIsHistoryModalOpen] = useState(false);
  const [employeeHistory, setEmployeeHistory] = useState<any[]>([]);
  const [editReason, setEditReason] = useState('');

  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [modalError, setModalError] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  const [currentUserRole, setCurrentUserRole] = useState<string>('');

  // Add form state
  const [locations, setLocations] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    address: '',
    category: 'PRODUCTION_WORKER',
    designation: '',
    locationId: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    notes: '',
    username: '',
    password: '',
    monthlyTarget: '',
  });

  // Edit employee state
  const [editFormData, setEditFormData] = useState({
    fullName: '',
    phoneNumber: '',
    email: '',
    category: 'PRODUCTION_WORKER',
    designation: '',
    locationId: '',
  });

  // Password reset / set state
  const [newPassword, setNewPassword] = useState('');
  const [usernameInput, setUsernameInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [availableRoles, setAvailableRoles] = useState<any[]>([]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const query = new URLSearchParams();
      query.append('limit', '500');
      if (search) query.append('search', search);
      if (categoryFilter) query.append('category', categoryFilter);
      if (statusFilter) query.append('status', statusFilter);

      const [empRes, sumRes, locRes, rolesRes] = await Promise.all([
        apiRequest(`/employees?${query.toString()}`),
        apiRequest('/employees/summary'),
        apiRequest('/locations'),
        apiRequest('/users/roles').catch(() => null),
      ]);

      setEmployees(empRes.data.employees);
      setSummary(sumRes.data);
      setLocations(locRes.data.locations || []);
      if (rolesRes?.data?.roles) {
        setAvailableRoles(rolesRes.data.roles);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch employee data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        const u = JSON.parse(storedUser);
        setCurrentUserRole(u.role || '');
      } catch (e) {}
    }
    fetchData();
  }, [search, categoryFilter, statusFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');

    const nameVal = validatePersonName(formData.fullName, 'Full Name');
    if (!nameVal.isValid) {
      setModalError(nameVal.message || 'Invalid full name');
      return;
    }

    if (formData.phoneNumber) {
      const phoneVal = validateMobile(formData.phoneNumber);
      if (!phoneVal.isValid) {
        setModalError(phoneVal.message || 'Invalid phone number');
        return;
      }
    }

    if (formData.email) {
      const emailVal = validateEmail(formData.email);
      if (!emailVal.isValid) {
        setModalError(emailVal.message || 'Invalid email address');
        return;
      }
    }

    const hasUsername = Boolean(formData.username.trim());
    const hasPassword = Boolean(formData.password);
    if (hasUsername !== hasPassword) {
      setModalError('Enter both a username and a password to create a login account, or leave both empty.');
      return;
    }
    if (hasPassword) {
      const passwordVal = validatePassword(formData.password);
      if (!passwordVal.isValid) {
        setModalError(passwordVal.message || 'Invalid password');
        return;
      }
    }
    if (formData.category === 'OTHER_STAFF' && (hasUsername || hasPassword)) {
      setModalError('Login credentials are not available for the Other Staff category.');
      return;
    }

    setModalLoading(true);
    try {
      await apiRequest('/employees', {
        method: 'POST',
        body: JSON.stringify(formData),
      });
      setSuccessMsg('Employee created successfully.');
      setIsAddModalOpen(false);
      setFormData({
        fullName: '',
        phoneNumber: '',
        email: '',
        address: '',
        category: 'PRODUCTION_WORKER',
        designation: '',
        locationId: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        notes: '',
        username: '',
        password: '',
        monthlyTarget: '',
      });
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to create employee');
    } finally {
      setModalLoading(false);
    }
  };

  const openEditModal = (emp: Employee) => {
    setSelectedEmp(emp);
    setEditFormData({
      fullName: emp.fullName || '',
      phoneNumber: emp.phoneNumber || '',
      email: emp.email || '',
      category: emp.category || 'PRODUCTION_WORKER',
      designation: emp.designation || '',
      locationId: (emp as any).locationId?._id || (emp as any).locationId?.id || (emp as any).locationId || emp.location?.id || '',
    });
    setEditReason('');
    setModalError('');
    setIsEditModalOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editReason.trim()) {
      setModalError('Reason for edit is required.');
      return;
    }

    setModalError('');
    setModalLoading(true);

    try {
      const targetEmpId = selectedEmp?.id || (selectedEmp as any)?._id;
      await apiRequest(`/employees/${targetEmpId}`, {
        method: 'PUT',
        body: JSON.stringify({
          ...editFormData,
          editReason: editReason.trim(),
        }),
      });

      setSuccessMsg(`Employee ${editFormData.fullName} profile updated with reason logged!`);
      setIsEditModalOpen(false);
      setEditReason('');
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to update employee details');
    } finally {
      setModalLoading(false);
    }
  };

  const openHistoryModal = async (emp: Employee) => {
    setSelectedEmp(emp);
    setModalError('');
    setIsHistoryModalOpen(true);
    setEmployeeHistory([]);
    try {
      const targetEmpId = emp.id || (emp as any)?._id;
      const res = await apiRequest(`/employees/${targetEmpId}/history`);
      setEmployeeHistory(res.data?.history || []);
    } catch (err: any) {
      setModalError(err.message || 'Failed to fetch edit history.');
    }
  };
      setModalError(err.message || 'Failed to update employee details');
    } finally {
      setModalLoading(false);
    }
  };

  const openPasswordModal = (emp: Employee) => {
    setSelectedEmp(emp);
    setNewPassword('');
    setUsernameInput(emp.user?.username || '');
    setShowPassword(false);
    setModalError('');
    setIsPasswordModalOpen(true);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');
    setModalLoading(true);

    if (!newPassword || newPassword.length < 8) {
      setModalError('Password must be at least 8 characters long.');
      setModalLoading(false);
      return;
    }

    const linkedUser = selectedEmp?.user || selectedEmp?.userId;
    if (!linkedUser && !usernameInput.trim()) {
      setModalError('Enter a username to create a login account for this employee.');
      setModalLoading(false);
      return;
    }

    try {
      const rawUser = selectedEmp?.user || selectedEmp?.userId;
      let targetUserId = '';
      if (rawUser) {
        if (typeof rawUser === 'string') {
          targetUserId = rawUser;
        } else if (typeof rawUser === 'object' && rawUser !== null) {
          targetUserId = (rawUser as any).id || (rawUser as any)._id || '';
        }
      }

      if (targetUserId) {
        // Reset password and update username for existing linked user
        await apiRequest(`/users/${targetUserId}/reset-password`, {
          method: 'POST',
          body: JSON.stringify({ newPassword, username: usernameInput || undefined }),
        });
        setSuccessMsg(`Username and password for ${selectedEmp?.fullName} updated successfully!`);
      } else {
        // Create user login and link to employee
        const empId = selectedEmp?.id || (selectedEmp as any)?._id;
        const email = selectedEmp?.email || `${usernameInput}@villzone.local`;

        // Create user via users API
        const userRes = await apiRequest('/users', {
          method: 'POST',
          body: JSON.stringify({
            fullName: selectedEmp?.fullName,
            email,
            username: usernameInput || undefined,
            password: newPassword,
            role: selectedEmp?.category === 'BRANCH_MANAGER' ? 'BRANCH_MANAGER' :
                  selectedEmp?.category === 'MARKETING_EMPLOYEE' ? 'MARKETING_EMPLOYEE' : 'PRODUCTION_WORKER',
            locationId: (selectedEmp as any)?.locationId?._id || selectedEmp?.location?.id,
          }),
        });

        if (userRes.data?.id) {
          await apiRequest(`/employees/${empId}/link-user`, {
            method: 'POST',
            body: JSON.stringify({ userId: userRes.data.id }),
          });
        }
        setSuccessMsg(`User login created and password set for ${selectedEmp?.fullName}!`);
      }

      setIsPasswordModalOpen(false);
      fetchData();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      setModalError(err.message || 'Failed to update user password.');
    } finally {
      setModalLoading(false);
    }
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await apiRequest(`/employees/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      });
      fetchData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update employee status');
    }
  };

  return (
    <div className="space-y-8 max-w-full overflow-hidden">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold text-navy bg-lemon px-3 py-1 rounded-full w-fit mb-2 border border-lemon/60 shadow-sm">
            <Users className="w-3.5 h-3.5 text-navy" />
            <span>Personnel & Workforce Management</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Employee Directory</h1>
        </div>
        <button
          onClick={() => {
            setModalError('');
            setErrorMsg('');
            setFormData((prev) => ({
              ...prev,
              locationId: prev.locationId || (locations.length === 1 ? locations[0].id : ''),
            }));
            setIsAddModalOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-3 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg transition-all border border-lemon/60 shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          <span>Add Employee</span>
        </button>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
          <button onClick={() => setSuccessMsg('')} className="text-emerald-800">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!isAddModalOpen && !isEditModalOpen && !isPasswordModalOpen && errorMsg && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
            <p className="text-xs text-navy/60 font-bold uppercase tracking-wider">Total Employees</p>
            <h3 className="text-2xl font-extrabold text-navy mt-1">{summary.total}</h3>
            <p className="text-xs text-navy/50 mt-2 font-medium">Active: <strong className="text-emerald-700">{summary.active}</strong> | Inactive: <strong className="text-red-600">{summary.inactive}</strong></p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
            <p className="text-xs text-navy/60 font-bold uppercase tracking-wider">Production Workers</p>
            <h3 className="text-2xl font-extrabold text-navy mt-1">{summary.categories.productionWorkers}</h3>
            <p className="text-xs text-navy/50 mt-2 font-medium">Factory & branch plant staff</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
            <p className="text-xs text-navy/60 font-bold uppercase tracking-wider">Marketing Employees</p>
            <h3 className="text-2xl font-extrabold text-navy mt-1">{summary.categories.marketingEmployees}</h3>
            <p className="text-xs text-navy/50 mt-2 font-medium">Sales & outreach team</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-navy/10">
            <p className="text-xs text-navy/60 font-bold uppercase tracking-wider">Branch Managers</p>
            <h3 className="text-2xl font-extrabold text-navy mt-1">{summary.categories.branchManagers}</h3>
            <p className="text-xs text-navy/50 mt-2 font-medium">Branch operation heads</p>
          </div>
        </div>
      )}

      {/* Filters & Search */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-navy/10 flex flex-col md:flex-row items-center gap-4">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-navy/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, employee ID, phone or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
          />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
          >
            <option value="">All Categories</option>
            <option value="PRODUCTION_WORKER">Production Worker</option>
            <option value="MARKETING_EMPLOYEE">Marketing Employee</option>
            <option value="BRANCH_MANAGER">Branch Manager</option>
            <option value="OTHER_STAFF">Other Staff</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
          >
            <option value="">All Status</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
            <option value="ON_LEAVE">On Leave</option>
            <option value="TERMINATED">Terminated</option>
          </select>
        </div>
      </div>

      {/* Employee Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-navy/10 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[850px]">
            <thead>
              <tr className="bg-workspace border-b border-navy/10 text-[11px] font-extrabold text-navy uppercase tracking-wider">
                <th className="py-4 px-6 whitespace-nowrap">Employee ID / Name</th>
                <th className="py-4 px-6 whitespace-nowrap">Category</th>
                <th className="py-4 px-6 whitespace-nowrap">Location</th>
                <th className="py-4 px-6 whitespace-nowrap">Phone</th>
                <th className="py-4 px-6 whitespace-nowrap">Status</th>
                <th className="py-4 px-6 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy/10 text-xs font-medium">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">Loading employees...</td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-navy/40 font-semibold">No employees found.</td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-glacier/5 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-glacier/15 text-navy font-extrabold flex items-center justify-center text-xs border border-glacier/30 shrink-0">
                          {emp.fullName.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <p className="font-extrabold text-navy">{emp.fullName}</p>
                          <p className="text-[11px] text-navy/50 font-mono">{emp.employeeId}</p>
                          {emp.user?.username && (
                            <p className="text-[10px] text-glacier font-mono font-bold">@{emp.user.username}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                        emp.category === 'BRANCH_MANAGER' ? 'bg-navy text-lemon border border-lemon/60' :
                        emp.category === 'PRODUCTION_WORKER' ? 'bg-glacier/20 text-navy' :
                        emp.category === 'MARKETING_EMPLOYEE' ? 'bg-emerald-100 text-emerald-800' : 'bg-workspace text-navy/70 border border-navy/10'
                      }`}>
                        {emp.category.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-navy/80 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-glacier shrink-0" />
                        <span>{emp.location?.name || 'Unassigned'}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-mono text-navy/80 whitespace-nowrap">
                      {emp.phoneNumber || 'No phone'}
                    </td>
                    <td className="py-4 px-6 whitespace-nowrap">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                        emp.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {emp.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        {emp.id || (emp as any)._id ? (
                          <Link
                            href={`/employees/${emp.id || (emp as any)._id}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-navy/5 text-navy hover:bg-navy hover:text-white rounded-lg text-[11px] font-bold transition-all"
                            title="View Profile"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </Link>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-navy/5 text-navy/40 rounded-lg text-[11px] font-bold">
                            <Eye className="w-3.5 h-3.5" /> Unavailable
                          </span>
                        )}

                        {(currentUserRole === 'SUPER_ADMIN' || currentUserRole === 'OWNER_ADMIN') && (
                          <>
                            <button
                              onClick={() => openEditModal(emp)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-lemon text-navy rounded-lg text-[11px] font-extrabold transition-all border border-lemon/60 shadow-sm"
                              title="Edit User Profile (Owner Only)"
                            >
                              <Edit className="w-3.5 h-3.5" /> Edit
                            </button>

                            <button
                              onClick={() => openPasswordModal(emp)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-glacier/15 hover:bg-glacier text-navy rounded-lg text-[11px] font-bold transition-all"
                              title="Set / Reset User Password"
                            >
                              <Lock className="w-3.5 h-3.5" /> Password
                            </button>
                          </>
                        )}

                        <button
                          onClick={() => openHistoryModal(emp)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-workspace hover:bg-navy/10 text-navy rounded-lg text-[11px] font-bold transition-all border border-navy/15"
                          title="View Edit History & Reasons"
                        >
                          <History className="w-3.5 h-3.5 text-glacier" /> History
                        </button>

                        <button
                          onClick={() => toggleStatus(emp.id || (emp as any)._id, emp.status)}
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                            emp.status === 'ACTIVE' ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {emp.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Employee Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl max-w-xl w-full p-6 sm:p-8 border border-navy/10 my-8 relative max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-navy/10 mb-6">
              <h2 className="text-lg font-extrabold text-navy">Add New Employee</h2>
              <button onClick={() => { setModalError(''); setIsAddModalOpen(false); }} className="text-navy/40 hover:text-navy">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Jane Smith"
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Employee Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => {
                      const category = e.target.value;
                      setFormData((prev) => ({
                        ...prev,
                        category,
                        ...(category === 'OTHER_STAFF' ? { username: '', password: '' } : {}),
                      }));
                    }}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  >
                    {availableRoles.filter((r) => r.isActive !== false).length > 0 ? (
                      availableRoles
                        .filter((r) => r.isActive !== false)
                        .map((r) => (
                          <option key={r.roleKey} value={r.roleKey}>
                            {r.displayName} {r.accountLimit > 0 ? `(Max ${r.accountLimit} accounts)` : ''}
                          </option>
                        ))
                    ) : (
                      <>
                        <option value="PRODUCTION_WORKER">Production Worker</option>
                        <option value="MARKETING_EMPLOYEE">Marketing Employee</option>
                        <option value="BRANCH_MANAGER">Branch Manager</option>
                        <option value="INVENTORY_MANAGER">Inventory Manager</option>
                        <option value="OTHER_STAFF">Other Staff</option>
                      </>
                    )}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Assigned Location</label>
                  <select
                    required
                    value={formData.locationId}
                    onChange={(e) => setFormData({ ...formData, locationId: e.target.value })}
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  >
                    <option value="">Select Location</option>
                    {locations.map((l) => (
                      <option key={l.id} value={l.id}>{l.name} ({l.type.replace('_', ' ')})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Phone Number</label>
                  <input
                    type="text"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    placeholder="+91 9876543210"
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Email Address</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="jane@villzone.com"
                    className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1.5">Designation</label>
                <input
                  type="text"
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                  placeholder="Senior Chemical Mixer"
                  className="w-full px-4 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              {/* Login Account Details (not available for Other Staff) */}
              {formData.category !== 'OTHER_STAFF' && (
              <div className="p-4 bg-glacier/10 rounded-2xl border border-glacier/30 space-y-3">
                <div className="text-xs font-extrabold text-navy flex items-center gap-1.5">
                  <span>Create User Login Credentials (Optional)</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-navy uppercase tracking-wider mb-1">Username</label>
                    <input
                      type="text"
                      value={formData.username}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      placeholder="e.g. worker_rahul"
                      className="w-full px-3 py-2 bg-white border border-navy/15 rounded-lg text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-navy uppercase tracking-wider mb-1">Password</label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="••••••••"
                      minLength={8}
                      className="w-full px-3 py-2 bg-white border border-navy/15 rounded-lg text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                    />
                    <p className="text-[10px] text-navy/50 font-medium mt-1">Min. 8 characters. Fill both fields to create a login.</p>
                  </div>
                </div>
              </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-navy/10">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-2.5 bg-workspace hover:bg-navy/10 text-navy font-bold text-xs rounded-xl border border-navy/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2.5 bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs rounded-xl shadow-lg border border-lemon/60 disabled:opacity-50"
                >
                  {modalLoading ? 'Creating...' : 'Create Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Employee Modal */}
      {isEditModalOpen && selectedEmp && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 relative max-h-[90vh] overflow-y-auto border border-navy/10">
            <div className="flex items-center justify-between pb-3 border-b border-navy/10 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-navy">Edit Employee Profile</h3>
                <p className="text-xs text-navy/60 font-medium">ID: {selectedEmp.employeeId}</p>
              </div>
              <button onClick={() => setIsEditModalOpen(false)} className="p-1 text-navy/40 hover:text-navy">
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4 text-xs font-bold text-navy">
              <div>
                <label className="block text-navy/70 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editFormData.fullName}
                  onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-navy/70 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={editFormData.phoneNumber}
                    onChange={(e) => setEditFormData({ ...editFormData, phoneNumber: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy"
                  />
                </div>
                <div>
                  <label className="block text-navy/70 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={editFormData.email}
                    onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-navy/70 mb-1">Category</label>
                  <select
                    value={editFormData.category}
                    onChange={(e) => setEditFormData({ ...editFormData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy"
                  >
                    {availableRoles.filter((r) => r.isActive !== false).length > 0 ? (
                      availableRoles
                        .filter((r) => r.isActive !== false)
                        .map((r) => (
                          <option key={r.roleKey} value={r.roleKey}>
                            {r.displayName} {r.accountLimit > 0 ? `(Max ${r.accountLimit} accounts)` : ''}
                          </option>
                        ))
                    ) : (
                      <>
                        <option value="PRODUCTION_WORKER">Production Worker</option>
                        <option value="MARKETING_EMPLOYEE">Marketing Employee</option>
                        <option value="BRANCH_MANAGER">Branch Manager</option>
                        <option value="INVENTORY_MANAGER">Inventory Manager</option>
                        <option value="OTHER_STAFF">Other Staff</option>
                      </>
                    )}
                  </select>
                  <p className="text-[10px] text-navy/50 font-medium mt-1">
                    Changing the category also updates the linked login account role.
                  </p>
                </div>
                <div>
                  <label className="block text-navy/70 mb-1">Designation</label>
                  <input
                    type="text"
                    value={editFormData.designation}
                    onChange={(e) => setEditFormData({ ...editFormData, designation: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy"
                  />
                </div>
              </div>

              <div>
                <label className="block text-navy/70 mb-1">Assigned Location</label>
                <select
                  value={editFormData.locationId}
                  onChange={(e) => setEditFormData({ ...editFormData, locationId: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy"
                >
                  <option value="">Select Location</option>
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>{l.name} ({l.type.replace('_', ' ')})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">
                  Reason for Edit / Change *
                </label>
                <textarea
                  required
                  rows={2}
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  placeholder="Specify why this profile is being edited (e.g. Promotion, Name correction, Transfer)..."
                  className="w-full p-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy focus:outline-none focus:ring-2 focus:ring-glacier"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-workspace text-navy font-extrabold text-xs hover:bg-navy/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2.5 rounded-xl bg-lemon hover:bg-lemon-hover text-navy font-extrabold text-xs shadow-md border border-lemon/60 disabled:opacity-50"
                >
                  {modalLoading ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Set / Reset User Password Modal */}
      {isPasswordModalOpen && selectedEmp && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 relative max-h-[90vh] overflow-y-auto border border-navy/10">
            <div className="flex items-center justify-between pb-3 border-b border-navy/10 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-navy">Set / Reset User Password</h3>
                <p className="text-xs text-navy/60 font-medium">Employee: {selectedEmp.fullName}</p>
              </div>
              <button onClick={() => setIsPasswordModalOpen(false)} className="p-1 text-navy/40 hover:text-navy">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-4 p-3 rounded-xl bg-workspace border border-navy/10 text-[11px] font-semibold text-navy/70 space-y-1">
              <p>Login Email: <strong className="text-navy">{selectedEmp.user?.email || selectedEmp.email || 'Not set'}</strong></p>
              <p>Current Username: <strong className="text-navy font-mono">{selectedEmp.user?.username ? `@${selectedEmp.user.username}` : 'Not assigned'}</strong></p>
              <p>Current Password: <strong className="text-navy tracking-wider">••••••••</strong> <span className="text-navy/40">(stored hashed - it cannot be displayed, only reset)</span></p>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs font-bold text-navy">
              <div>
                <label className="block text-navy/70 mb-1">Username (Login Identifier)</label>
                <input
                  type="text"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  placeholder="Optional username (leave empty if unassigned)"
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy font-mono"
                />
              </div>

              <div>
                <label className="block text-navy/70 mb-1">New Password (Min 8 Characters)</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="w-full pl-3.5 pr-10 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-bold text-navy"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-navy/40 hover:text-navy"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-[11px] text-blue-900 font-medium leading-relaxed">
                <strong>Account Notice:</strong> Updating these fields will save username <strong>@{usernameInput || 'unspecified'}</strong> and set the new login password for {selectedEmp.fullName}.
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-workspace text-navy font-extrabold text-xs hover:bg-navy/5"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={modalLoading}
                  className="px-5 py-2.5 rounded-xl bg-navy text-white font-extrabold text-xs shadow-md hover:bg-navy-light disabled:opacity-50"
                >
                  {modalLoading ? 'Saving...' : 'Save Username & Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit History Modal */}
      {isHistoryModalOpen && selectedEmp && (
        <div className="fixed inset-0 bg-navy/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-6 relative max-h-[85vh] overflow-y-auto border border-navy/10 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-navy/10">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-glacier" />
                <div>
                  <h3 className="text-base font-extrabold text-navy">Edit History & Reasons</h3>
                  <p className="text-xs text-navy/60 font-medium">Employee: {selectedEmp.fullName} ({selectedEmp.employeeId})</p>
                </div>
              </div>
              <button onClick={() => setIsHistoryModalOpen(false)} className="p-1 text-navy/40 hover:text-navy font-bold">
                ✕
              </button>
            </div>

            {employeeHistory.length === 0 ? (
              <div className="py-8 text-center text-navy/40 font-semibold text-xs bg-workspace rounded-2xl p-4">
                No past edit history found for this employee profile.
              </div>
            ) : (
              <div className="space-y-3">
                {employeeHistory.map((log: any, idx: number) => (
                  <div key={idx} className="p-4 bg-workspace rounded-2xl border border-navy/10 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between text-navy/60 text-[11px] font-mono">
                      <span>Edited by: <strong className="text-navy">{log.editedBy || 'Business Owner'}</strong></span>
                      <span>{new Date(log.createdAt).toLocaleString()}</span>
                    </div>
                    {log.details && (
                      <p className="font-extrabold text-navy text-xs">
                        {log.details}
                      </p>
                    )}
                    {log.reason && (
                      <div className="mt-1 p-2.5 bg-lemon/20 rounded-xl border border-lemon/40 text-navy font-medium flex items-start gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-navy shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-extrabold uppercase text-navy/60 block">Reason for Change:</span>
                          <span className="font-bold text-xs">{log.reason}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setIsHistoryModalOpen(false)}
                className="px-5 py-2 bg-navy text-white font-extrabold text-xs rounded-xl shadow-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
