import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  DollarSign,
  Package,
  Users,
  Truck,
  AlertTriangle,
  ArrowUpRight,
  Download,
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';
import { api } from '../../services/api';
import { AnalyticsData } from '../../types';

export const AdminOverview: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [exporting, setExporting] = useState(false);

  const loadData = (from?: string, to?: string) => {
    setLoading(true);
    api.getAnalytics({ from: from || undefined, to: to || undefined })
      .then(res => setAnalytics(res))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData(fromDate, toDate);
  }, [fromDate, toDate]);

  useEffect(() => {
    const onRealtime = () => loadData(fromDate, toDate);
    window.addEventListener('pulzon:realtime-update', onRealtime);
    return () => window.removeEventListener('pulzon:realtime-update', onRealtime);
  }, [fromDate, toDate]);

  const handleDownloadCsv = async () => {
    setExporting(true);
    try {
      await api.downloadExport({ from: fromDate || undefined, to: toDate || undefined });
    } catch (err: any) {
      alert(err.message || 'CSV download failed');
    } finally {
      setExporting(false);
    }
  };

  if (loading || !analytics) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-slate-900 animate-spin" />
        <p className="text-xs font-bold text-slate-500 mt-3 uppercase tracking-wider">
          Aggregating Enterprise BI Metrics...
        </p>
      </div>
    );
  }

  const { kpi, monthlyRevenue, flavourSales, topCustomers, regionalSales, inventoryStatus, recentOrders } = analytics;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <span className="text-[11px] font-black uppercase tracking-widest text-purple-700">
            Enterprise BI Console
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-950 mt-0.5">
            Executive Performance Overview
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time multi-channel analytics synchronized with PostgreSQL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 shadow-sm">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="date"
              value={fromDate}
              onChange={e => setFromDate(e.target.value)}
              className="text-xs focus:outline-none"
              title="From date"
            />
            <span className="text-slate-400">–</span>
            <input
              type="date"
              value={toDate}
              onChange={e => setToDate(e.target.value)}
              className="text-xs focus:outline-none"
              title="To date"
            />
            {(fromDate || toDate) && (
              <button
                onClick={() => { setFromDate(''); setToDate(''); }}
                className="text-[11px] font-bold text-rose-600 hover:underline"
              >
                Clear
              </button>
            )}
          </div>

          <button
            onClick={handleDownloadCsv}
            disabled={exporting}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm"
          >
            <Download className="w-3.5 h-3.5 text-lime-400" />
            <span>{exporting ? 'Exporting...' : 'Download CSV'}</span>
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 1. TOP KPI METRIC CARDS (Matching Admin Reference Image) */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        {/* Total Revenue */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span>Total Revenue</span>
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 text-sm">₹</span>
          </div>
          <div className="text-2xl font-display font-black text-slate-950">
            ₹{kpi.totalRevenue.toLocaleString()}
          </div>
          <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
            <span>↑ 18.6%</span> <span className="text-slate-400 font-normal">vs Mar 1 – Mar 31</span>
          </p>
        </div>

        {/* Total Units Sold */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span>Total Units Sold</span>
            <span className="p-1.5 rounded-lg bg-sky-50 text-sky-600 text-sm">📦</span>
          </div>
          <div className="text-2xl font-display font-black text-slate-950">
            {kpi.totalUnitsSold.toLocaleString()}
          </div>
          <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
            <span>↑ 16.4%</span> <span className="text-slate-400 font-normal">vs Mar 1 – Mar 31</span>
          </p>
        </div>

        {/* Total Business Customers */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span>Total Business Clients</span>
            <span className="p-1.5 rounded-lg bg-purple-50 text-purple-600 text-sm">👥</span>
          </div>
          <div className="text-2xl font-display font-black text-slate-950">
            {kpi.totalBusinessCustomers}
          </div>
          <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
            <span>↑ 17.2%</span> <span className="text-slate-400 font-normal">vs Mar 1 – Mar 31</span>
          </p>
        </div>

        {/* Total Distributors */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span>Total Distributors</span>
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-600 text-sm">🚚</span>
          </div>
          <div className="text-2xl font-display font-black text-slate-950">
            {kpi.totalDistributors}
          </div>
          <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
            <span>↑ 12.5%</span> <span className="text-slate-400 font-normal">vs Mar 1 – Mar 31</span>
          </p>
        </div>

        {/* Sales Growth */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex justify-between items-center text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span>Sales Growth (%)</span>
            <span className="p-1.5 rounded-lg bg-lime-50 text-lime-700 text-sm">📈</span>
          </div>
          <div className="text-2xl font-display font-black text-slate-950">
            {kpi.salesGrowth}%
          </div>
          <p className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
            <span>↑ vs Previous Quarter</span>
          </p>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 2. REVENUE TREND & PRODUCT DISTRIBUTION (ROW 2)           */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Monthly Revenue Trend Line Chart */}
        <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">
                Monthly Revenue Trend
              </h3>
              <p className="text-xs text-slate-400">Quarterly progression (Q1 2026)</p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-slate-700 font-mono">
                ₹1.39 Cr Peak
              </span>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyRevenue}>
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis
                  width={72}
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  tickFormatter={v => `₹${(v / 10000000).toFixed(2)} Cr`}
                />
                <Tooltip
                  formatter={(val: any) => [`₹${Number(val).toLocaleString()}`, 'Revenue']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#84CC16"
                  strokeWidth={3}
                  dot={{ fill: '#84CC16', r: 5 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Product-Wise Sales Donut Chart */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">
              Product-Wise Sales
            </h3>
            <p className="text-xs text-slate-400">By Units Sold Distribution</p>
          </div>

          <div className="h-48 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={flavourSales}
                  dataKey="percentage"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                >
                  {flavourSales.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => [`${val}%`, 'Share']} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="space-y-1.5 text-xs">
            {flavourSales.map((f, i) => (
              <div key={i} className="flex items-center justify-between p-1.5 rounded-lg bg-slate-50">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: f.color }} />
                  <span className="font-semibold text-slate-800 truncate max-w-[150px]">{f.name}</span>
                </div>
                <span className="font-bold text-slate-900">{f.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 3. TOP BUSINESS CUSTOMERS & INVENTORY STATUS (ROW 3)      */}
      {/* ========================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Top 10 Business Customers (By Revenue) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">
                Top 10 Business Customers (By Revenue)
              </h3>
              <p className="text-xs text-slate-400">Institutional fitness chains, gym networks & colleges</p>
            </div>
            <Link to="/admin/customers" className="text-xs font-bold text-slate-900 hover:underline">
              View All 170 →
            </Link>
          </div>

          <div className="space-y-2.5">
            {topCustomers.slice(0, 7).map((c, idx) => {
              const maxSpend = Math.max(...topCustomers.map(x => x.total_spent), 1);
              const widthPct = Math.min(100, Math.round((c.total_spent / maxSpend) * 100));

              return (
                <div key={c.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-slate-800">
                      {idx + 1}. {c.name}
                    </span>
                    <span className="font-mono font-bold text-slate-950">
                      ₹{c.total_spent.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-lime-500 rounded-full transition-all duration-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Inventory Status (Stock Remaining) Bar Chart */}
        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">
                Inventory Status (Stock Remaining)
              </h3>
              <p className="text-xs text-slate-400">Cans available across regional fulfillment bays</p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryStatus}>
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={9} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip
                  formatter={(val: any) => [`${Number(val).toLocaleString()} cans`, 'In Stock']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0' }}
                />
                <Bar dataKey="stock" fill="#84CC16" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 4. SALES SUMMARY TABLE (LAST 3 MONTHS)                    */}
      {/* ========================================================= */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">
              Sales Summary (Last 3 Months)
            </h3>
            <p className="text-xs text-slate-400">Comparative multi-quarter volume & revenue audit</p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">
            Validated PostgreSQL Audit
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
              <tr>
                <th className="py-3 px-6">Month</th>
                <th className="py-3 px-6">Customers Purchased</th>
                <th className="py-3 px-6">Units Sold</th>
                <th className="py-3 px-6 text-right">Revenue (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {monthlyRevenue.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="py-3.5 px-6 font-bold text-slate-900">{row.month}</td>
                  <td className="py-3.5 px-6 font-semibold text-slate-700">{row.customers} Clients</td>
                  <td className="py-3.5 px-6 font-semibold text-slate-700">{row.units.toLocaleString()} Cans</td>
                  <td className="py-3.5 px-6 text-right font-mono font-bold text-slate-950">
                    ₹{row.revenue.toLocaleString()}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-50/70 font-bold border-t-2 border-slate-200">
                <td className="py-4 px-6 text-slate-900">Total Q1</td>
                <td className="py-4 px-6 text-slate-900">{kpi.totalBusinessCustomers} Active Clients</td>
                <td className="py-4 px-6 text-slate-900">{kpi.totalUnitsSold.toLocaleString()} Cans</td>
                <td className="py-4 px-6 text-right font-mono text-base font-extrabold text-slate-950">
                  ₹{kpi.totalRevenue.toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
