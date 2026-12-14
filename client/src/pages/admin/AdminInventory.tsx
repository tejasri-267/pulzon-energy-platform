import React, { useEffect, useState } from 'react';
import {
  Boxes,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Plus,
  RefreshCw,
  Search,
  CheckCircle2,
  X
} from 'lucide-react';
import { InventoryRecord, InventoryTransaction } from '../../types';
import { api } from '../../services/api';

export const AdminInventory: React.FC = () => {
  const [inventory, setInventory] = useState<InventoryRecord[]>([]);
  const [transactions, setTransactions] = useState<InventoryTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Restock / Stock Adjustment Modal
  const [isAdjustModalOpen, setIsAdjustModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<InventoryRecord | null>(null);
  const [adjustAmount, setAdjustAmount] = useState<number>(5000);
  const [adjustType, setAdjustType] = useState<'restock' | 'adjustment'>('restock');
  const [adjustNotes, setAdjustNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchInventory = () => {
    setLoading(true);
    api.getInventory()
      .then(res => {
        setInventory(res.inventory);
        setTransactions(res.transactions);
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchInventory();
    const onRealtime = () => fetchInventory();
    window.addEventListener('pulzon:realtime-update', onRealtime);
    return () => window.removeEventListener('pulzon:realtime-update', onRealtime);
  }, []);

  const handleOpenAdjust = (rec: InventoryRecord) => {
    setSelectedRecord(rec);
    setAdjustAmount(5000);
    setAdjustType('restock');
    setAdjustNotes('Batch production intake Mumbai Central Hub');
    setErrorMsg(null);
    setIsAdjustModalOpen(true);
  };

  const handleAdjustSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRecord) return;
    setSubmitting(true);
    setErrorMsg(null);

    const change = adjustType === 'restock' ? Math.abs(adjustAmount) : -Math.abs(adjustAmount);

    try {
      await api.adjustStock(selectedRecord.product_id, change, adjustType, adjustNotes);
      setIsAdjustModalOpen(false);
      fetchInventory();
    } catch (err: any) {
      setErrorMsg(err.message || 'Inventory adjustment failed');
    } finally {
      setSubmitting(false);
    }
  };

  const totalStock = inventory.reduce((sum, i) => sum + i.current_stock, 0);
  const lowStockCount = inventory.filter(i => i.current_stock <= i.low_stock_threshold).length;

  const filteredInventory = inventory.filter(i =>
    i.product_name.toLowerCase().includes(search.toLowerCase()) ||
    i.sku.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-slate-950">
            Inventory &amp; Warehouse Logistics
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Audit-trailed stock transactions preventing negative inventory across regional hubs.
          </p>
        </div>

        <button
          onClick={fetchInventory}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
          <span>Refresh Stock</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Available Cans</span>
          <div className="text-2xl font-display font-black text-slate-950">
            {totalStock.toLocaleString()} Units
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold">Across all 5 regional temperature-controlled hubs</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Low Stock Threshold Warnings</span>
          <div className="text-2xl font-display font-black text-amber-600">
            {lowStockCount} Flavours Flagged
          </div>
          <p className="text-[11px] text-slate-400">Trigger threshold set at 5,000 units</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Audit Log Status</span>
          <div className="text-2xl font-display font-black text-slate-950">
            {transactions.length} Verified Logs
          </div>
          <p className="text-[11px] text-slate-400">Transaction history permanently preserved</p>
        </div>
      </div>

      {/* Main Stock Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
          <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">
            Live Warehouse Stock Status
          </h3>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search inventory..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-6">Product / SKU</th>
                <th className="py-3 px-6">Fulfillment Hub</th>
                <th className="py-3 px-6">Current Stock</th>
                <th className="py-3 px-6">Reserved / Pending</th>
                <th className="py-3 px-6">Stock Status</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredInventory.map(rec => (
                <tr key={rec.id} className="hover:bg-slate-50/50">
                  <td className="py-4 px-6">
                    <div className="font-bold text-slate-900 text-sm">{rec.product_name}</div>
                    <div className="font-mono text-[11px] text-slate-400">{rec.sku}</div>
                  </td>
                  <td className="py-4 px-6 text-slate-600 font-medium">
                    {rec.warehouse_location}
                  </td>
                  <td className="py-4 px-6 font-mono font-bold text-slate-950 text-sm">
                    {rec.current_stock.toLocaleString()}
                  </td>
                  <td className="py-4 px-6 font-mono text-slate-500">
                    {rec.reserved_stock.toLocaleString()}
                  </td>
                  <td className="py-4 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      rec.current_stock > rec.low_stock_threshold
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}>
                      ● {rec.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => handleOpenAdjust(rec)}
                      className="px-3 py-1.5 rounded-xl bg-slate-950 text-white font-bold text-xs hover:bg-slate-800 transition-all"
                    >
                      Restock / Adjust
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Trail / Transactions Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h3 className="font-display font-bold text-sm text-slate-900 uppercase tracking-wider">
              Immutable Stock Movement Audit Trail
            </h3>
            <p className="text-[11px] text-slate-400">Every checkout and restock is permanently recorded</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-6">Timestamp</th>
                <th className="py-3 px-6">Product</th>
                <th className="py-3 px-6">Type</th>
                <th className="py-3 px-6">Reference ID</th>
                <th className="py-3 px-6">Change Qty</th>
                <th className="py-3 px-6">Audit Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.slice(0, 8).map(tx => (
                <tr key={tx.id} className="hover:bg-slate-50/50">
                  <td className="py-3.5 px-6 text-slate-500 font-mono">
                    {new Date(tx.created_at).toLocaleString()}
                  </td>
                  <td className="py-3.5 px-6 font-bold text-slate-900">{tx.product_name}</td>
                  <td className="py-3.5 px-6">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      tx.transaction_type === 'restock'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-sky-100 text-sky-800'
                    }`}>
                      {tx.transaction_type}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 font-mono font-semibold text-slate-700">
                    {tx.reference_id}
                  </td>
                  <td className={`py-3.5 px-6 font-mono font-bold ${tx.change_quantity > 0 ? 'text-emerald-600' : 'text-slate-900'}`}>
                    {tx.change_quantity > 0 ? `+${tx.change_quantity.toLocaleString()}` : tx.change_quantity.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-6 text-slate-600">{tx.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Restock Modal */}
      {isAdjustModalOpen && selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-display font-bold text-base text-slate-950">
                Adjust Inventory: {selectedRecord.product_name}
              </h3>
              <button
                onClick={() => setIsAdjustModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleAdjustSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Adjustment Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setAdjustType('restock')}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      adjustType === 'restock'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    + Restock (Add)
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustType('adjustment')}
                    className={`py-2 rounded-xl text-xs font-bold transition-all ${
                      adjustType === 'adjustment'
                        ? 'bg-rose-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    - Deduct (Correction)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Quantity (Cans)</label>
                <input
                  type="number"
                  required
                  min="1"
                  value={adjustAmount}
                  onChange={e => setAdjustAmount(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Transaction Audit Note</label>
                <input
                  type="text"
                  required
                  value={adjustNotes}
                  onChange={e => setAdjustNotes(e.target.value)}
                  placeholder="e.g. Batch #B-882 received from bottling plant"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAdjustModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-slate-950 text-white text-xs font-bold disabled:opacity-50"
                >
                  {submitting ? 'Updating...' : 'Confirm Audit Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
