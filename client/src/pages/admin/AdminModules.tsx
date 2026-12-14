import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileSpreadsheet,
  Download,
  Star,
  Save,
  ExternalLink
} from 'lucide-react';
import { api } from '../../services/api';
import { AnalyticsData, PlatformSettings, Product, ProductReview } from '../../types';

const FLAVOUR_SWATCHES: Record<string, [string, string]> = {
  'Berry Blast': ['#8B5CF6', '#38BDF8'],
  'Tropical Thunder': ['#FBBF24', '#F97316'],
  'Watermelon Rush': ['#FB7185', '#86EFAC'],
  'Guava Storm': ['#F472B6', '#22C55E'],
  'Citrus Voltage': ['#FDE047', '#4ADE80'],
  'PULZON Original': ['#18181B', '#A3E635']
};

// 1. FLAVOUR MANAGEMENT MODULE (100% live from PostgreSQL products)
export const AdminFlavours: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFlavours = () => {
    api.getProducts()
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFlavours();
    const onRealtime = () => loadFlavours();
    window.addEventListener('pulzon:realtime-update', onRealtime);
    return () => window.removeEventListener('pulzon:realtime-update', onRealtime);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-slate-950">Flavour Palette &amp; Studio Photography</h1>
          <p className="text-xs text-slate-500 mt-0.5">Live flavour expressions, 4-shot commercial photography suites, and formulations synced with PostgreSQL.</p>
        </div>
        <Link
          to="/admin/products"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-950 text-white text-xs font-bold hover:bg-slate-800 transition-all"
        >
          <span>Manage SKUs &amp; Images</span>
          <ExternalLink className="w-3.5 h-3.5 text-lime-400" />
        </Link>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading flavour expressions...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {products.map((p) => {
            const colors = FLAVOUR_SWATCHES[p.flavour] || ['#64748B', '#84CC16'];
            const shots = [
              { label: 'Isolated Can', url: p.gallery?.can || p.image_url },
              { label: 'Studio Setting', url: p.gallery?.lifestyle || p.image_url },
              { label: 'Botanicals', url: p.gallery?.fruit || p.image_url },
              { label: '12-Pack', url: p.gallery?.multipack || p.image_url }
            ];
            return (
              <div key={p.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-800 font-mono">
                    {p.sku}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                      p.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {p.status}
                    </span>
                    <div className="flex gap-1">
                      <span className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: colors[0] }} />
                      <span className="w-4 h-4 rounded-full border border-black/10" style={{ backgroundColor: colors[1] }} />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-display font-bold text-lg text-slate-900">{p.flavour}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mt-0.5">{p.short_description}</p>
                </div>

                {/* 4-Illustration Suite Grid */}
                <div className="grid grid-cols-4 gap-2">
                  {shots.map(s => (
                    <div key={s.label} className="space-y-1">
                      <div className="aspect-square rounded-xl overflow-hidden bg-[#FAFAFA] border border-slate-200">
                        <img
                          src={s.url}
                          alt={`${p.flavour} - ${s.label}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500 text-center truncate">{s.label}</div>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-xs">
                  <span className="text-slate-400">Live Stock ({p.caffeine_content} Caffeine)</span>
                  <span className="font-mono font-bold text-slate-900">{p.stock_quantity.toLocaleString()} Cans</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

// 2. PRODUCT PERFORMANCE MODULE (Live from PostgreSQL analytics + order_items)
export const AdminPerformance: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAnalytics()
      .then(setAnalytics)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-extrabold text-slate-950">Product Performance & Channel Velocity</h1>
        <p className="text-xs text-slate-500 mt-0.5">Live unit margin, order volume, stock capacity, and customer rating matrix from PostgreSQL.</p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">
          Live SKU Performance Matrix
        </h3>

        {loading || !analytics ? (
          <div className="py-10 text-center text-xs text-slate-400">Aggregating SKU performance...</div>
        ) : (
          <div className="space-y-3">
            {analytics.profitability.map(item => (
              <div key={item.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-slate-900 text-sm">{item.name}</span>
                  <span className="ml-2 text-[11px] font-mono text-slate-400">{item.sku}</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Orders Sold: <strong className="text-slate-800">{item.unitsSold.toLocaleString()}</strong> • Order Revenue: <strong className="text-slate-800">₹{item.orderRevenue.toLocaleString()}</strong> • Stock: <strong className="text-slate-800">{item.stockQuantity.toLocaleString()}</strong>
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 font-mono font-bold">
                    {item.margin}% Margin
                  </span>
                  <span className="font-bold text-amber-500">★ {item.rating.toFixed(1)} ({item.reviewCount})</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// 3. REPORTS MODULE (Authenticated CSV Export + Live Coverage Metrics)
export const AdminReports: React.FC = () => {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    api.getAnalytics().then(setAnalytics).catch(console.error);
  }, []);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await api.downloadExport();
    } catch (err: any) {
      alert(err.message || 'CSV download failed');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-slate-950">Executive BI Reports & Data Downloads</h1>
          <p className="text-xs text-slate-500 mt-0.5">Audit-grade live PostgreSQL exports.</p>
        </div>
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-bold hover:bg-slate-800 transition-all shadow-sm"
        >
          <Download className="w-4 h-4 text-lime-400" />
          <span>{downloading ? 'Generating CSV...' : 'Download Master CSV Report'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: 'Revenue & Margin Audit',
            format: 'CSV / Excel',
            records: analytics ? `₹${analytics.kpi.totalRevenue.toLocaleString()} Total` : 'Live PostgreSQL'
          },
          {
            title: 'Regional Distributor Performance',
            format: 'CSV',
            records: analytics ? `${analytics.regionalSales.length} Regional Hubs` : 'Live PostgreSQL'
          },
          {
            title: 'Warehouse Stock Balance Log',
            format: 'CSV',
            records: analytics ? `₹${analytics.kpi.inventoryValue.toLocaleString()} Inventory Value` : 'Live PostgreSQL'
          }
        ].map((r, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
            <FileSpreadsheet className="w-8 h-8 text-emerald-600" />
            <h3 className="font-display font-bold text-base text-slate-900">{r.title}</h3>
            <p className="text-xs text-slate-500">Coverage: {r.records} • Format: {r.format}</p>
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 hover:text-lime-600 pt-2"
            >
              <span>Download Dataset</span>
              <span>↓</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// 4. CUSTOMER FEEDBACK & REVIEWS MODULE (Live from PostgreSQL product_reviews)
export const AdminFeedback: React.FC = () => {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getReviews()
      .then(setReviews)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-extrabold text-slate-950">Customer Feedback & Taste Sentiment</h1>
        <p className="text-xs text-slate-500 mt-0.5">Live verified customer reviews stored in PostgreSQL <code>product_reviews</code>.</p>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading customer reviews...</div>
      ) : reviews.length === 0 ? (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center text-xs text-slate-500">
          No customer reviews submitted yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {reviews.map(rev => (
            <div key={rev.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-sm text-slate-900">{rev.customer_name}</h4>
                  <p className="text-[11px] text-slate-400">
                    {new Date(rev.created_at).toLocaleDateString()} • Flavour: <strong className="text-slate-700">{rev.flavour || rev.product_name}</strong>
                  </p>
                </div>
                <div className="flex text-amber-400">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400" />
                  ))}
                </div>
              </div>
              {rev.review_title && <p className="text-xs font-bold text-slate-800">{rev.review_title}</p>}
              <p className="text-xs text-slate-600 leading-relaxed font-sans">"{rev.review_text}"</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// 5. SETTINGS MODULE (Persisted in PostgreSQL platform_settings)
export const AdminSettings: React.FC = () => {
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.getSettings().then(setSettings).catch(console.error);
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    try {
      const updated = await api.updateSettings(settings);
      setSettings(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      alert(err.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (!settings) {
    return <div className="py-12 text-center text-xs text-slate-400">Loading platform configuration...</div>;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-display font-extrabold text-slate-950">Enterprise Configuration & Brand Settings</h1>
        <p className="text-xs text-slate-500 mt-0.5">Persisted directly in PostgreSQL <code>platform_settings</code>.</p>
      </div>

      <form onSubmit={handleSave} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Brand Name & Identity</label>
            <input
              type="text"
              value={settings.brand_name}
              onChange={e => setSettings({ ...settings, brand_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Brand Slogan</label>
            <input
              type="text"
              value={settings.brand_slogan}
              onChange={e => setSettings({ ...settings, brand_slogan: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Standard Currency</label>
              <input
                type="text"
                value={settings.currency}
                onChange={e => setSettings({ ...settings, currency: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">GST Tax Rate (%)</label>
              <input
                type="number"
                step="0.1"
                value={settings.gst_rate}
                onChange={e => setSettings({ ...settings, gst_rate: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Low Stock Alert Threshold (Cans)</label>
            <input
              type="number"
              value={settings.low_stock_threshold}
              onChange={e => setSettings({ ...settings, low_stock_threshold: Number(e.target.value) })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
          {saved && <span className="text-xs font-bold text-emerald-600">✓ Configuration saved to PostgreSQL</span>}
          <button
            type="submit"
            disabled={saving}
            className="ml-auto px-6 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-2"
          >
            <Save className="w-4 h-4 text-lime-400" />
            <span>{saving ? 'Saving...' : 'Save Configuration'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
