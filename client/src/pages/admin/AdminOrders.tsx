import React, { useEffect, useState } from 'react';
import { ShoppingCart, Search, Filter, CheckCircle2, Clock, Truck, XCircle, RefreshCw } from 'lucide-react';
import { Order } from '../../types';
import { api } from '../../services/api';

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchOrders = () => {
    setLoading(true);
    api.getOrders()
      .then(res => setOrders(res))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
    const onRealtime = () => fetchOrders();
    window.addEventListener('pulzon:realtime-update', onRealtime);
    return () => window.removeEventListener('pulzon:realtime-update', onRealtime);
  }, []);

  const handleUpdateStatus = async (orderId: string, newStatus: string, cancelAction?: 'approve' | 'reject') => {
    setUpdatingId(orderId);
    try {
      await api.updateOrderStatus(orderId, newStatus, cancelAction);
      fetchOrders();
    } catch (err: any) {
      alert(`Error updating order: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredOrders = orders.filter(o => {
    const matchSearch =
      o.order_number.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_name.toLowerCase().includes(search.toLowerCase()) ||
      o.customer_email.toLowerCase().includes(search.toLowerCase());
    const matchStatus =
      statusFilter === 'All'
        ? true
        : statusFilter === 'cancel_requested'
        ? o.cancel_status === 'requested' && o.order_status !== 'cancelled'
        : o.order_status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-slate-950">
            Order Fulfillment &amp; Transactions
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor verified checkouts, track cold-chain courier logistics, and update order statuses.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm"
        >
          <RefreshCw className="w-3.5 h-3.5 text-slate-500" />
          <span>Refresh Orders</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by order ID, customer name, email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-slate-900"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
          <span className="text-xs font-bold text-slate-500">Filter:</span>
          {['All', 'processing', 'shipped', 'delivered', 'cancel_requested', 'cancelled'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all ${
                statusFilter === st
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === 'cancel_requested' ? 'Cancel Requests' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-6">Order ID &amp; Date</th>
                <th className="py-3.5 px-6">Customer Details</th>
                <th className="py-3.5 px-6">Purchased Cans &amp; Quantities</th>
                <th className="py-3.5 px-6">Total Amount</th>
                <th className="py-3.5 px-6">Payment</th>
                <th className="py-3.5 px-6">Order Status</th>
                <th className="py-3.5 px-6 text-right">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Loading live orders...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No orders matching query.
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-50/50">
                    <td className="py-4 px-6">
                      <div className="font-mono font-bold text-slate-900 text-sm">{order.order_number}</div>
                      <div className="text-[11px] text-slate-400">{new Date(order.created_at).toLocaleDateString()}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{order.tracking_number}</div>
                    </td>

                    <td className="py-4 px-6">
                      <div className="font-bold text-slate-900">{order.customer_name}</div>
                      <div className="text-[11px] text-slate-500">{order.customer_email}</div>
                      <div className="text-[10px] text-slate-400">{order.city}, {order.state}</div>
                    </td>

                    <td className="py-4 px-6">
                      <div className="space-y-1">
                        {order.items.map((i, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-lime-500 flex-shrink-0" />
                            <span className="font-semibold text-slate-800">
                              {i.quantity}x {i.product_name}
                            </span>
                            <span className="text-[10px] text-slate-400">({i.flavour})</span>
                          </div>
                        ))}
                      </div>
                    </td>

                    <td className="py-4 px-6 font-mono font-bold text-slate-950 text-sm">
                      ₹{order.total_amount.toLocaleString()}
                    </td>

                    <td className="py-4 px-6">
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                        ● {order.payment_status.toUpperCase()}
                      </span>
                      <div className="text-[10px] text-slate-400 mt-0.5">{order.payment_method}</div>
                    </td>

                    <td className="py-4 px-6">
                      <div className="flex flex-col items-start gap-1">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          order.order_status === 'delivered'
                            ? 'bg-emerald-100 text-emerald-800'
                            : order.order_status === 'shipped'
                            ? 'bg-sky-100 text-sky-800'
                            : order.order_status === 'cancelled'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {order.order_status.toUpperCase()}
                        </span>
                        {order.cancel_status === 'requested' && order.order_status !== 'cancelled' && (
                          <div className="mt-1 px-2 py-1 rounded-lg bg-rose-50 border border-rose-200 text-[10px] text-rose-800 max-w-[180px]">
                            <div className="font-extrabold uppercase">Cancel Requested</div>
                            {order.cancel_reason && <div className="opacity-80 truncate" title={order.cancel_reason}>{order.cancel_reason}</div>}
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-6 text-right">
                      <div className="flex flex-col items-end gap-1.5">
                        <select
                          value={order.order_status}
                          disabled={updatingId === order.id}
                          onChange={e => handleUpdateStatus(order.id, e.target.value)}
                          className="text-xs font-bold bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 focus:outline-none text-slate-800"
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        {order.cancel_status === 'requested' && order.order_status !== 'cancelled' && (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={updatingId === order.id}
                              onClick={() => handleUpdateStatus(order.id, 'cancelled', 'approve')}
                              className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-bold"
                            >
                              Approve &amp; Restock
                            </button>
                            <button
                              type="button"
                              disabled={updatingId === order.id}
                              onClick={() => handleUpdateStatus(order.id, order.order_status, 'reject')}
                              className="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold"
                            >
                              Decline
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
