import React, { useEffect, useState } from 'react';
import { Download, Calendar } from 'lucide-react';
import { api } from '../../services/api';
import { AnalyticsData } from '../../types';

export const AdminAnalytics: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [exporting, setExporting] = useState(false);

  const loadAnalytics = (from?: string, to?: string) => {
    setLoading(true);
    api.getAnalytics({ from: from || undefined, to: to || undefined })
      .then(res => setData(res))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAnalytics(fromDate, toDate);
  }, [fromDate, toDate]);

  useEffect(() => {
    const onRealtime = () => loadAnalytics(fromDate, toDate);
    window.addEventListener('pulzon:realtime-update', onRealtime);
    return () => window.removeEventListener('pulzon:realtime-update', onRealtime);
  }, [fromDate, toDate]);

  const handleExport = async () => {
    setExporting(true);
    try {
      await api.downloadExport({ from: fromDate || undefined, to: toDate || undefined }, 'PULZON_BI_Executive_Report.csv');
    } catch (err: any) {
      alert(err.message || 'Failed to download CSV');
    } finally {
      setExporting(false);
    }
  };

  if (loading || !data) {
    return (
      <div className="py-20 flex justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-slate-900 animate-spin" />
      </div>
    );
  }

  const { kpi, regionalSales, profitability } = data;
  const avgMargin = profitability.length > 0
    ? (profitability.reduce((s, p) => s + p.margin, 0) / profitability.length).toFixed(1)
    : '72.0';
  const avgCogs = profitability.length > 0
    ? (profitability.reduce((s, p) => s + p.cogs, 0) / profitability.length).toFixed(2)
    : '51.00';

  return (
    <div className="space-y-8">
      {/* Header & Date Filter */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-slate-950">
            Business Intelligence & Predictive Analytics
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Live database-driven unit economics, repeat purchase velocity, and downloadable reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <input
              type="date"
              value={fromDate}
              onChange={e => setFromDate(e.target.value)}
              className="text-xs text-slate-700 focus:outline-none"
              title="From date"
            />
            <span className="text-slate-400">→</span>
            <input
              type="date"
              value={toDate}
              onChange={e => setToDate(e.target.value)}
              className="text-xs text-slate-700 focus:outline-none"
              title="To date"
            />
            {(fromDate || toDate) && (
              <button
                onClick={() => { setFromDate(''); setToDate(''); }}
                className="text-[11px] font-bold text-rose-600 hover:underline ml-1"
              >
                Reset
              </button>
            )}
          </div>

          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm"
          >
            <Download className="w-4 h-4 text-lime-400" />
            <span>{exporting ? 'Exporting...' : 'Export BI Data (CSV)'}</span>
          </button>
        </div>
      </div>

      {/* Live BI Metrics Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Average Order Value (AOV)</span>
          <div className="text-2xl font-display font-black text-slate-950">
            ₹{kpi.averageOrderValue.toLocaleString()}
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold">Computed from live orders</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Repeat Purchase Rate</span>
          <div className="text-2xl font-display font-black text-slate-950">{kpi.repeatPurchaseRate}%</div>
          <p className="text-[11px] text-emerald-600 font-semibold">Accounts with 2+ orders in PostgreSQL</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Gross Product Margin</span>
          <div className="text-2xl font-display font-black text-slate-950">{avgMargin}% Avg</div>
          <p className="text-[11px] text-slate-400">Est. COGS ₹{avgCogs} per 330ml pack unit</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Live Warehouse Inventory Value</span>
          <div className="text-2xl font-display font-black text-slate-950">
            ₹{kpi.inventoryValue.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-400">At current retail valuation across SKUs</p>
        </div>
      </div>

      {/* Regional Performance & Flavour Margin Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">
            Regional Hub Sales Performance vs Quota
          </h3>

          <div className="space-y-4 pt-2">
            {regionalSales.map((r, i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-800">{r.hub}</span>
                  <span className="font-mono text-slate-950">₹{r.sales.toLocaleString()} ({r.share}%)</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-lime-500 to-emerald-500 rounded-full"
                    style={{ width: `${Math.min(100, Math.round((r.sales / Math.max(1, r.target)) * 100))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">
            Live SKU Unit Profitability Breakdown
          </h3>

          <div className="space-y-2 text-xs">
            {profitability.map(p => (
              <div key={p.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">{p.flavour} <span className="text-[10px] text-slate-400 font-mono">({p.sku})</span></p>
                  <p className="text-[10px] text-slate-400 font-mono">Retail: ₹{p.retailPrice} • Est. COGS: ₹{p.cogs} • Sold: {p.unitsSold}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                    {p.margin}% Margin
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
