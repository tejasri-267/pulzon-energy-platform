import React, { useEffect, useState } from 'react';
import { Users, Search, Building2, Dumbbell, GraduationCap, Briefcase, Award } from 'lucide-react';
import { Customer } from '../../types';
import { api } from '../../services/api';

export const AdminCustomers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  useEffect(() => {
    api.getCustomers()
      .then(res => setCustomers(res))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'b2b_gym':
        return { label: 'Fitness Chain / Gym', color: 'bg-emerald-50 text-emerald-700', icon: Dumbbell };
      case 'b2b_college':
        return { label: 'University / Campus', color: 'bg-purple-50 text-purple-700', icon: GraduationCap };
      case 'b2b_corporate':
        return { label: 'Corporate Wellness', color: 'bg-sky-50 text-sky-700', icon: Briefcase };
      case 'b2b_sports_club':
        return { label: 'Athletic Academy', color: 'bg-amber-50 text-amber-700', icon: Award };
      default:
        return { label: 'Direct Consumer', color: 'bg-slate-100 text-slate-700', icon: Users };
    }
  };

  const filtered = customers.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'All' ? true : c.customer_type === typeFilter;
    return matchSearch && matchType;
  });

  const totalSpentAll = customers.reduce((sum, c) => sum + c.total_spent, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-slate-950">
            Customer Accounts &amp; B2B Partners
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Profiles, institutional gyms, university contracts, and direct consumer purchase history.
          </p>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Active Accounts</span>
          <div className="text-2xl font-display font-black text-slate-950">{customers.length} Accounts</div>
          <p className="text-[11px] text-emerald-600 font-semibold">170 B2B Key Institutional Partners</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Cumulative Spend Recorded</span>
          <div className="text-2xl font-display font-black text-slate-950">
            ₹{totalSpentAll.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400">Average spend per partner: ₹{Math.round(totalSpentAll / (customers.length || 1)).toLocaleString()}</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Repeat Reorder Velocity</span>
          <div className="text-2xl font-display font-black text-slate-950">92.4% Retention</div>
          <p className="text-[11px] text-emerald-600 font-semibold">Automated bi-weekly wholesale replenishments</p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search customer name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          <span className="text-xs font-bold text-slate-500">Segment:</span>
          {['All', 'b2b_gym', 'b2b_college', 'b2b_corporate', 'direct_consumer'].map(type => (
            <button
              key={type}
              onClick={() => setTypeFilter(type)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                typeFilter === type
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {type === 'All' ? 'All Accounts' : type.replace('b2b_', '').toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-6">Client / Partner Name</th>
                <th className="py-3.5 px-6">Segment / Classification</th>
                <th className="py-3.5 px-6">Contact Email</th>
                <th className="py-3.5 px-6">Completed Orders</th>
                <th className="py-3.5 px-6">Cumulative Spend</th>
                <th className="py-3.5 px-6 text-right">Last Order Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(c => {
                const badge = getTypeBadge(c.customer_type);
                const Icon = badge.icon;

                return (
                  <tr key={c.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6 font-bold text-slate-900 text-sm">
                      {c.name}
                    </td>
                    <td className="py-4 px-6">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${badge.color}`}>
                        <Icon className="w-3 h-3" />
                        <span>{badge.label}</span>
                      </span>
                    </td>
                    <td className="py-4 px-6 text-slate-500 font-mono">{c.email}</td>
                    <td className="py-4 px-6 font-mono font-semibold text-slate-800">
                      {c.total_orders} Shipments
                    </td>
                    <td className="py-4 px-6 font-mono font-bold text-slate-950 text-sm">
                      ₹{c.total_spent.toLocaleString()}
                    </td>
                    <td className="py-4 px-6 text-right text-slate-500 font-mono">
                      {c.last_order_date}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
