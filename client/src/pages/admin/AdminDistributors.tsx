import React, { useEffect, useState } from 'react';
import { Phone, Mail, Search, Plus, Edit2, X } from 'lucide-react';
import { Distributor } from '../../types';
import { api } from '../../services/api';

export const AdminDistributors: React.FC = () => {
  const [distributors, setDistributors] = useState<Distributor[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Distributor | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '',
    contact_person: '',
    email: '',
    phone: '',
    regional_hub: 'West Hub (Mumbai)',
    territory: '',
    monthly_target: 1000000,
    ytd_sales: 0,
    commission_rate: 8.5,
    active_status: true
  });

  const loadDistributors = () => {
    setLoading(true);
    api.getDistributors()
      .then(res => setDistributors(res))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDistributors();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      contact_person: '',
      email: '',
      phone: '',
      regional_hub: 'West Hub (Mumbai)',
      territory: '',
      monthly_target: 1000000,
      ytd_sales: 0,
      commission_rate: 8.5,
      active_status: true
    });
    setIsModalOpen(true);
  };

  const openEdit = (d: Distributor) => {
    setEditing(d);
    setForm({
      name: d.name,
      contact_person: d.contact_person,
      email: d.email,
      phone: d.phone,
      regional_hub: d.regional_hub,
      territory: d.territory,
      monthly_target: d.monthly_target,
      ytd_sales: d.ytd_sales,
      commission_rate: d.commission_rate,
      active_status: d.active_status
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await api.updateDistributor(editing.id, form);
      } else {
        await api.createDistributor(form);
      }
      setIsModalOpen(false);
      loadDistributors();
    } catch (err: any) {
      alert(err.message || 'Failed to save distributor');
    } finally {
      setSaving(false);
    }
  };

  const totalYtd = distributors.reduce((sum, d) => sum + d.ytd_sales, 0);
  const avgCommission = distributors.length > 0
    ? (distributors.reduce((s, d) => s + d.commission_rate, 0) / distributors.length).toFixed(1)
    : '8.5';

  const filtered = distributors.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.regional_hub.toLowerCase().includes(search.toLowerCase()) ||
    d.territory.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-slate-950">
            Regional Hubs & Logistics Distributors
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {distributors.length} authorized enterprise distribution partners persisted in PostgreSQL.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm"
        >
          <Plus className="w-4 h-4 text-lime-400" />
          <span>Add Distributor</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Active Regional Hubs</span>
          <div className="text-2xl font-display font-black text-slate-950">
            {distributors.filter(d => d.active_status).length} Active Hubs
          </div>
          <p className="text-[11px] text-slate-400">Nationwide cold-chain distribution network</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">YTD Distributor Sales</span>
          <div className="text-2xl font-display font-black text-slate-950">
            ₹{totalYtd.toLocaleString()}
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold">Aggregated across {distributors.length} partners</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Average Regional Commission</span>
          <div className="text-2xl font-display font-black text-slate-950">{avgCommission}% Net</div>
          <p className="text-[11px] text-slate-400">Incentive tier for zero-breakage cold-chain delivery</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search regional hub, distributor or territory..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none"
          />
        </div>
      </div>

      {/* Distributors Grid */}
      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading distributors...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map(d => {
            const targetPct = Math.min(100, Math.round((d.ytd_sales / Math.max(1, d.monthly_target * 6)) * 100));

            return (
              <div key={d.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700">
                      {d.regional_hub}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold ${d.active_status ? 'text-emerald-600' : 'text-slate-400'}`}>
                        ● {d.active_status ? 'Active Hub' : 'Inactive'}
                      </span>
                      <button
                        onClick={() => openEdit(d)}
                        className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-900"
                        title="Edit Distributor"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-display font-bold text-base text-slate-900">{d.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">Territory: <strong className="text-slate-800">{d.territory}</strong></p>

                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-mono text-[11px]">{d.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-mono text-[11px]">{d.phone}</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">YTD Revenue</span>
                    <span className="font-mono font-bold text-slate-950">₹{d.ytd_sales.toLocaleString()}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-lime-500 rounded-full"
                      style={{ width: `${targetPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>Target: ₹{(d.monthly_target * 6).toLocaleString()}</span>
                    <span className="text-emerald-600 font-bold">{targetPct}% Fulfilled</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-display font-bold text-lg text-slate-950">
                {editing ? 'Edit Distributor Partner' : 'Add New Distributor'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Company Name</label>
                  <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Contact Person</label>
                  <input required value={form.contact_person} onChange={e => setForm({ ...form, contact_person: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email</label>
                  <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone</label>
                  <input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Regional Hub</label>
                  <input required value={form.regional_hub} onChange={e => setForm({ ...form, regional_hub: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Territory</label>
                  <input required value={form.territory} onChange={e => setForm({ ...form, territory: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Monthly Target (₹)</label>
                  <input type="number" required value={form.monthly_target} onChange={e => setForm({ ...form, monthly_target: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">YTD Sales (₹)</label>
                  <input type="number" required value={form.ytd_sales} onChange={e => setForm({ ...form, ytd_sales: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-xl border border-slate-200 font-bold text-slate-600">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl bg-slate-950 text-white font-bold">
                  {saving ? 'Saving...' : editing ? 'Save Changes' : 'Create Distributor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
