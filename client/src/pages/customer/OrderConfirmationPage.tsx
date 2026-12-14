import React, { useEffect, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle2, Truck, Package, Clock, ShieldCheck, ArrowRight, Printer, XCircle, X } from 'lucide-react';
import { Order } from '../../types';
import { api } from '../../services/api';

export const OrderConfirmationPage: React.FC = () => {
  const { orderNumber } = useParams<{ orderNumber: string }>();
  const location = useLocation();
  const [order, setOrder] = useState<Order | null>((location.state as any)?.order || null);
  const [loading, setLoading] = useState(!order);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('Ordered wrong flavour / pack size');
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (orderNumber) {
      api.getOrderById(orderNumber)
        .then(res => setOrder(res))
        .catch(err => console.error(err))
        .finally(() => setLoading(false));
    }
  }, [orderNumber]);

  const handleRequestCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    setCancelling(true);
    try {
      const updated = await api.requestOrderCancel(order.id, cancelReason, order.customer_email);
      setOrder(updated);
      setShowCancelModal(false);
    } catch (err: any) {
      alert(err.message || 'Could not submit cancel request');
    } finally {
      setCancelling(false);
    }
  };

  if (loading || !order) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-slate-900 animate-spin" />
          <p className="text-xs font-bold text-slate-500">Retrieving Order #{orderNumber}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAFAFA] min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Success Card Header */}
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-100 shadow-sm text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <span className="text-[11px] font-black uppercase tracking-widest px-3 py-1 rounded-full bg-lime-100 text-lime-800">
            Payment Verified & Inventory Deducted
          </span>

          <h1 className="text-3xl sm:text-4xl font-display font-black text-slate-950">
            Thank you, {order.customer_name}!
          </h1>

          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            Your PULZON order has been confirmed. A cold-chain dispatch batch has been reserved for you.
          </p>

          <div className="pt-2 flex flex-wrap justify-center gap-6 text-xs text-slate-500 font-mono">
            <div>Order Reference: <strong className="text-slate-900">{order.order_number}</strong></div>
            <div>Tracking ID: <strong className="text-slate-900">{order.tracking_number}</strong></div>
            <div>Date: <strong className="text-slate-900">{new Date(order.created_at).toLocaleDateString()}</strong></div>
          </div>
        </div>

        {/* Live Cold-Chain Tracking Timeline */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Truck className="w-4 h-4 text-slate-900" />
            <span>Fulfillment & Dispatch Timeline</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 relative">
            {[
              { title: 'Order Verified', desc: 'Stock deducted safely in DB', done: true },
              { title: 'Cold-Chain Packing', desc: 'Recyclable insulated carton', done: true },
              { title: 'Dispatched from Hub', desc: 'In transit via courier', done: order.order_status === 'shipped' || order.order_status === 'delivered' },
              { title: 'Delivered', desc: 'Enjoy iced cold', done: order.order_status === 'delivered' }
            ].map((step, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                <div className="flex items-center gap-2">
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    step.done ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'
                  }`}>
                    {step.done ? '✓' : idx + 1}
                  </span>
                  <span className="text-xs font-bold text-slate-900">{step.title}</span>
                </div>
                <p className="text-[11px] text-slate-500 pl-7">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Order Details & Items */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-100 pb-4">
            <h3 className="font-display font-bold text-lg text-slate-950">Purchased Cans</h3>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Invoice</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {order.items.map((item, i) => (
              <div key={i} className="py-4 first:pt-0 flex items-center gap-4">
                <div className="w-16 h-16 bg-[#FAFAFA] rounded-xl overflow-hidden flex items-center justify-center border border-slate-100 flex-shrink-0">
                  <img src={item.image_url} alt={item.product_name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-sm text-slate-900">{item.product_name}</h4>
                  <p className="text-xs text-slate-500">Flavour: {item.flavour} • SKU: {item.product_sku}</p>
                  <p className="text-xs text-slate-600 mt-1">
                    Qty: {item.quantity} × ₹{item.unit_price}
                  </p>
                </div>
                <div className="font-display font-extrabold text-base text-slate-900">
                  ₹{item.total_price.toLocaleString()}
                </div>
              </div>
            ))}
          </div>

          {/* Pricing Breakdown */}
          <div className="border-t border-slate-100 pt-4 space-y-2 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">₹{order.subtotal.toLocaleString()}</span>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex justify-between text-emerald-600 font-semibold">
                <span>Promotional Discount</span>
                <span>-₹{order.discount_amount.toFixed(0)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-500">
              <span>Delivery Fee</span>
              <span className="font-semibold text-emerald-600">
                {order.delivery_fee === 0 ? 'FREE' : `₹${order.delivery_fee}`}
              </span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>GST Tax (5%)</span>
              <span className="font-semibold text-slate-900">₹{order.tax_amount.toFixed(0)}</span>
            </div>
            <div className="border-t border-slate-200 pt-3 flex justify-between items-baseline text-sm">
              <span className="font-bold text-slate-900">Total Paid</span>
              <span className="text-2xl font-display font-black text-slate-950">
                ₹{order.total_amount.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Cancellation Status Notice */}
        {(order.order_status === 'cancelled' || order.cancel_status === 'requested' || order.cancel_status === 'rejected') && (
          <div className={`p-5 rounded-3xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            order.order_status === 'cancelled'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : order.cancel_status === 'requested'
              ? 'bg-amber-50 border-amber-200 text-amber-900'
              : 'bg-slate-100 border-slate-200 text-slate-800'
          }`}>
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider">
                {order.order_status === 'cancelled'
                  ? 'Order Cancelled & Stock Restored'
                  : order.cancel_status === 'requested'
                  ? 'Cancellation Request Pending Review'
                  : 'Cancellation Request Declined'}
              </div>
              {order.cancel_reason && (
                <p className="text-xs mt-1 opacity-85">Reason: {order.cancel_reason}</p>
              )}
            </div>
            <span className="text-[11px] font-mono font-bold uppercase px-3 py-1 rounded-full bg-white/80">
              {order.order_status === 'cancelled' ? 'CANCELLED' : order.cancel_status?.toUpperCase()}
            </span>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/catalog"
              className="px-6 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-all"
            >
              ← Return to Catalogue
            </Link>
            {order.order_status !== 'delivered' &&
              order.order_status !== 'cancelled' &&
              order.cancel_status !== 'requested' && (
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  className="px-5 py-3 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition-all flex items-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Request Cancellation</span>
                </button>
              )}
          </div>
          <Link
            to="/portal"
            className="px-8 py-3.5 rounded-full bg-slate-950 hover:bg-slate-900 text-white text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 shadow-sm"
          >
            <span>View in Customer Account</span>
            <ArrowRight className="w-4 h-4 text-lime-400" />
          </Link>
        </div>
      </div>

      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display font-extrabold text-lg text-slate-950">
                  Request Cancellation
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Order <span className="font-mono font-bold text-slate-900">{order.order_number}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCancelModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRequestCancel} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Reason for cancellation</label>
                <select
                  value={cancelReason}
                  onChange={e => setCancelReason(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-slate-900"
                >
                  <option value="Ordered wrong flavour / pack size">Ordered wrong flavour / pack size</option>
                  <option value="Changed delivery schedule or address">Changed delivery schedule or address</option>
                  <option value="Duplicate checkout submission">Duplicate checkout submission</option>
                  <option value="No longer needed">No longer needed</option>
                </select>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCancelModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={cancelling}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold disabled:opacity-50"
                >
                  {cancelling ? 'Submitting...' : 'Submit Cancel Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
