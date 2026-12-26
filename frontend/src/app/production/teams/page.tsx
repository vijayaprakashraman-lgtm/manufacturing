'use client';

import React, { useEffect, useState } from 'react';
import { apiRequest } from '@/services/api';
import { Users, Plus, AlertCircle, Building, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export default function ProductionTeamsPage() {
  const [teams, setTeams] = useState<any[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showModal, setShowModal] = useState(false);

  const [teamName, setTeamName] = useState('');
  const [locationId, setLocationId] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const [teamsRes, locationsRes] = await Promise.all([
        apiRequest('/production/teams'),
        apiRequest('/locations'),
      ]);
      setTeams(teamsRes.data?.teams || []);
      setLocations(locationsRes.data?.locations || []);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch production teams');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/production/teams', {
        method: 'POST',
        body: JSON.stringify({ teamName, locationId }),
      });
      setShowModal(false);
      setTeamName('');
      setLocationId('');
      fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to create production team');
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-navy tracking-tight">Production Teams</h1>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 bg-lemon hover:bg-lemon-hover text-navy text-xs font-extrabold rounded-xl shadow-md transition-all flex items-center gap-2 border border-lemon/60 self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Production Team</span>
        </button>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-700 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading ? (
        <div className="p-12 text-center text-sm font-bold text-navy/50">Loading production teams...</div>
      ) : teams.length === 0 ? (
        <div className="p-12 bg-white rounded-2xl border border-navy/10 shadow-sm text-center">
          <Users className="w-12 h-12 text-navy/30 mx-auto mb-3" />
          <h3 className="text-sm font-extrabold text-navy">No Production Teams Found</h3>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {teams.map((team) => (
            <div key={team.id} className="bg-white p-5 rounded-2xl border border-navy/10 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-glacier/15 text-navy flex items-center justify-center font-extrabold border border-glacier/30">
                    <Users className="w-5 h-5 text-glacier" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-navy">{team.teamName}</h3>
                    <p className="text-[11px] text-navy/60 flex items-center gap-1 mt-0.5 font-medium">
                      <Building className="w-3 h-3 text-navy/40" />
                      <span>{team.locationId?.name || 'Location Unassigned'}</span>
                    </p>
                  </div>
                </div>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold rounded-full uppercase tracking-wider">
                  {team.status || 'ACTIVE'}
                </span>
              </div>

              <div className="pt-3 border-t border-navy/10 text-xs text-navy/70 flex items-center justify-between font-medium">
                <span>Team Leader:</span>
                <span className="font-extrabold text-navy">{team.teamLeaderId?.fullName || 'Not Assigned'}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-navy/60 z-50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-navy/10">
            <h2 className="text-lg font-extrabold text-navy">Create Production Team</h2>
            <form onSubmit={handleCreateTeam} className="space-y-4">
              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Team Name</label>
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  placeholder="e.g. Mixing Team Alpha"
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-semibold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                />
              </div>

              <div>
                <label className="block text-xs font-extrabold text-navy uppercase tracking-wider mb-1">Location</label>
                <select
                  required
                  value={locationId}
                  onChange={(e) => setLocationId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-workspace border border-navy/15 rounded-xl text-xs font-extrabold text-navy focus:outline-none focus:ring-2 focus:ring-glacier/30"
                >
                  <option value="">Select Location</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-navy/10">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-bold text-navy hover:bg-navy/10 rounded-xl border border-navy/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-lemon hover:bg-lemon-hover text-navy text-xs font-extrabold rounded-xl shadow-md border border-lemon/60"
                >
                  Save Team
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

