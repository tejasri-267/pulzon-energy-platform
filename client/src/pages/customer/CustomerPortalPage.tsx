import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Droplets,
  Plus,
  RefreshCw,
  LogOut,
  Lock,
  Sparkles,
  XCircle,
  X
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
  Cell
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { api } from '../../services/api';
import { Order, Product } from '../../types';

export const CustomerPortalPage: React.FC = () => {
  const { user, isAuthenticated, loading: authLoading, signIn, signUp, demoLogin, signOut } = useAuth();
  const { addToCart } = useCart();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Auth Modal / Form State
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('aryan.patel@pulzonfan.com');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [cancellingOrder, setCancellingOrder] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState('Ordered wrong flavour / pack size');
  const [cancelSubmitting, setCancelSubmitting] = useState(false);
  const [cancelToast, setCancelToast] = useState<string | null>(null);

  // Customer Hydration Tracker (Customer-entered, persisted in localStorage, no medical claims)
  const [dailyHydrationTarget] = useState(2500);
  const [currentHydration, setCurrentHydration] = useState<number>(() => {
    const saved = localStorage.getItem('pulzon_hydration_ml');
    return saved ? Number(saved) : 990;
  });

  useEffect(() => {
    localStorage.setItem('pulzon_hydration_ml', String(currentHydration));
  }, [currentHydration]);

  const loadOrdersAndProducts = () => {
    setLoading(true);
    Promise.all([
      api.getOrders({ email: user.email }).catch(() => []),
      api.getProducts({ status: 'active' }).catch(() => [])
    ])
      .then(([ordersRes, prodsRes]) => {
        setOrders(ordersRes);
        setProducts(prodsRes);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadOrdersAndProducts();
  }, [user.email, isAuthenticated]);

  const handleSubmitCancelRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancellingOrder) return;
    setCancelSubmitting(true);
    try {
      const updated = await api.requestOrderCancel(cancellingOrder.id, cancelReason, user.email);
      setOrders(prev => prev.map(o => (o.id === updated.id ? updated : o)));
      setCancellingOrder(null);
      setCancelToast(`Cancellation requested for order ${updated.order_number}.`);
      setTimeout(() => setCancelToast(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Could not submit cancellation request');
    } finally {
      setCancelSubmitting(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigningIn(true);
    setAuthError(null);
    try {
      if (authMode === 'signin') {
        await signIn(email, password);
      } else {
        await signUp(email, password, fullName || email.split('@')[0]);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed');
    } finally {
      setSigningIn(false);
    }
  };

  const handleDemoCustomer = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await demoLogin('customer');
    } catch (err: any) {
      setAuthError(err.message || 'Demo login failed');
    } finally {
      setSigningIn(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-slate-900 animate-spin" />
      </div>
    );
  }

  // Real metrics derived directly from the customer's PostgreSQL orders
  const totalOrders = orders.length;
  const totalSpending = orders.reduce((sum, o) => sum + o.total_amount, 0);
  const totalUnits = orders.reduce((sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0), 0);
  const pendingOrdersCount = orders.filter(o => o.order_status === 'processing' || o.order_status === 'pending').length;

  const spendingTrend = orders.length > 0
    ? [...orders].reverse().map(o => ({
        month: o.order_number,
        spent: Math.round(o.total_amount)
      }))
    : [{ month: 'No Orders Yet', spent: 0 }];

  const flavourMap = new Map<string, number>();
  orders.forEach(o => {
    o.items.forEach(i => {
      flavourMap.set(i.flavour, (flavourMap.get(i.flavour) || 0) + i.quantity);
    });
  });

  const palette = ['#A3E635', '#38BDF8', '#FB923C', '#8B5CF6', '#F472B6', '#22C55E'];
  const purchasedDistribution = flavourMap.size > 0
    ? Array.from(flavourMap.entries()).map(([name, units], idx) => ({
        name,
        units,
        percentage: Number(((units / Math.max(1, totalUnits)) * 100).toFixed(1)),
        color: palette[idx % palette.length]
      }))
    : [{ name: 'No Orders Yet', units: 1, percentage: 100, color: '#E2E8F0' }];

  const hydrationPercent = Math.min(100, Math.round((currentHydration / dailyHydrationTarget) * 100));
  const initials = user.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() || 'PL';

  return (
    <div className="bg-[#FAFAFA] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Customer Sign-In Banner if not signed in */}
        {!isAuthenticated && (
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-5 space-y-2">
              <span className="text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full bg-purple-50 text-purple-700">
                Supabase Customer Account
              </span>
              <h2 className="text-xl font-display font-black text-slate-950">
                Sign in to manage orders & personal tracking
              </h2>
              <p className="text-xs text-slate-500">
                Currently previewing sample history for <strong>{user.email}</strong>. Sign in with Supabase Auth or try 1-click Demo Customer sign-in.
              </p>
              <button
                type="button"
                onClick={handleDemoCustomer}
                disabled={signingIn}
                className="mt-2 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-extrabold transition-all"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Demo Customer Quick Sign-In</span>
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {authError && (
                <div className="sm:col-span-2 p-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200">
                  {authError}
                </div>
              )}
              {authMode === 'signup' && (
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={fullName}
                  onChange={e => setFullName(e.target.value)}
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-xl border border-slate-200"
                />
              )}
              <input
                type="email"
                required
                placeholder="Email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200"
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200"
              />
              <button
                type="submit"
                disabled={signingIn}
                className="py-2.5 px-4 rounded-xl bg-slate-950 text-white font-bold flex items-center justify-center gap-2"
              >
                <Lock className="w-3.5 h-3.5 text-lime-400" />
                <span>{authMode === 'signin' ? 'Sign In' : 'Create Account'}</span>
              </button>
              <button
                type="button"
                onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-bold"
              >
                {authMode === 'signin' ? 'Need an account? Sign Up' : 'Have an account? Sign In'}
              </button>
            </form>
          </div>
        )}

        {/* Profile Card Header */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-900 text-white font-display font-black text-2xl flex items-center justify-center border-2 border-slate-800 shadow-md">
              {initials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-display font-black text-slate-950">{user.name}</h1>
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-lime-100 text-lime-800">
                  {isAuthenticated ? 'Verified Account' : 'Guest Preview'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{user.email} • {user.phone || '+91 98765 43210'}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/catalog"
              className="px-5 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-bold hover:bg-slate-800 transition-all flex items-center gap-1.5"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Shop More Cans</span>
            </Link>
            {isAuthenticated && (
              <button
                onClick={signOut}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 text-xs font-bold flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </div>

        {/* 1. TOP 4 KPI CARDS (100% live from customer orders) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
            <div className="flex justify-between items-center text-xs text-slate-500 font-semibold uppercase tracking-wider">
              <span>Total Orders</span>
              <span className="p-2 rounded-xl bg-slate-50 text-slate-700">📦</span>
            </div>
            <div className="text-3xl font-display font-extrabold text-slate-950">{totalOrders}</div>
            <p className="text-[11px] text-slate-400">Live records for {user.email}</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
            <div className="flex justify-between items-center text-xs text-slate-500 font-semibold uppercase tracking-wider">
              <span>Total Spending</span>
              <span className="p-2 rounded-xl bg-slate-50 text-slate-700">₹</span>
            </div>
            <div className="text-3xl font-display font-extrabold text-slate-950">
              ₹{Math.round(totalSpending).toLocaleString()}
            </div>
            <p className="text-[11px] text-emerald-600 font-semibold">Cumulative verified order value</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
            <div className="flex justify-between items-center text-xs text-slate-500 font-semibold uppercase tracking-wider">
              <span>Total Packs Purchased</span>
              <span className="p-2 rounded-xl bg-slate-50 text-slate-700">⚡</span>
            </div>
            <div className="text-3xl font-display font-extrabold text-slate-950">
              {totalUnits.toLocaleString()}
            </div>
            <p className="text-[11px] text-slate-400">Across {flavourMap.size || 0} flavours</p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-2">
            <div className="flex justify-between items-center text-xs text-slate-500 font-semibold uppercase tracking-wider">
              <span>Active Processing</span>
              <span className="p-2 rounded-xl bg-slate-50 text-slate-700">⏱</span>
            </div>
            <div className="text-3xl font-display font-extrabold text-slate-950">{pendingOrdersCount}</div>
            <p className="text-[11px] text-slate-400">Orders pending dispatch / delivery</p>
          </div>
        </div>

        {/* 2. CHARTS & BREAKDOWNS SECTION */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Order Spending History
              </h3>
              <p className="text-xs text-slate-400">Live PostgreSQL order amounts</p>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={spendingTrend}>
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} tickFormatter={v => `₹${v}`} />
                  <Tooltip formatter={(val: any) => [`₹${Number(val).toLocaleString()}`, 'Spent']} />
                  <Line type="monotone" dataKey="spent" stroke="#84CC16" strokeWidth={3} dot={{ fill: '#84CC16', r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Flavours Ordered
                </h3>
                <p className="text-xs text-slate-400">Your personal flavour mix</p>
              </div>
              <span className="text-xs font-bold text-slate-700 font-mono">
                {totalUnits.toLocaleString()} Units
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
              <div className="sm:col-span-5 h-56 flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={purchasedDistribution} dataKey="units" nameKey="name" innerRadius={50} outerRadius={75} paddingAngle={3}>
                      {purchasedDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(val: any) => [`${Number(val).toLocaleString()} units`, 'Volume']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="sm:col-span-7 space-y-2 text-xs">
                {purchasedDistribution.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-slate-50">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="font-semibold text-slate-800">{item.name}</span>
                    </div>
                    <span className="font-bold text-slate-900">{item.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 3. HYDRATION PROGRESS TRACKER */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-sky-500" />
                <h3 className="text-base font-display font-bold text-slate-950">
                  Daily Hydration & Fluid Intake Tracker
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Log your personal fluid consumption based on your entered target (Not medical advice).
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setCurrentHydration(prev => prev + 330)}
                className="px-3.5 py-1.5 rounded-xl bg-sky-50 text-sky-700 hover:bg-sky-100 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>+ 330ml Can Log</span>
              </button>
              <button
                onClick={() => setCurrentHydration(0)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 transition-colors"
                title="Reset Log"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold">
              <span className="text-slate-700">Logged Fluid: {currentHydration} ml</span>
              <span className="text-sky-600">{hydrationPercent}% of {dailyHydrationTarget} ml goal</span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-lime-400 rounded-full transition-all duration-500"
                style={{ width: `${hydrationPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* 4. RECENT ORDERS TABLE */}
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-display font-bold text-base text-slate-950 uppercase tracking-wider">
              Order History & Live Tracking
            </h3>
            <span className="text-xs text-slate-500">Synced with PostgreSQL orders</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3.5 px-6">Order ID</th>
                  <th className="py-3.5 px-6">Product / Items</th>
                  <th className="py-3.5 px-6">Total Amount</th>
                  <th className="py-3.5 px-6">Payment</th>
                  <th className="py-3.5 px-6">Fulfillment Status</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={6} className="py-8 text-center text-slate-400">Loading your orders...</td></tr>
                ) : orders.length === 0 ? (
                  <tr><td colSpan={6} className="py-8 text-center text-slate-400">No orders placed for {user.email} yet.</td></tr>
                ) : (
                  orders.map(order => (
                    <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-4 px-6 font-mono font-bold text-slate-900">{order.order_number}</td>
                      <td className="py-4 px-6">
                        <div className="space-y-0.5">
                          {order.items.map((item, idx) => (
                            <div key={idx} className="font-semibold text-slate-800">
                              {item.quantity}x {item.product_name}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-6 font-bold text-slate-900">₹{order.total_amount.toLocaleString()}</td>
                      <td className="py-4 px-6">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700">
                          ● {order.payment_status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-col items-start gap-1">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            order.order_status === 'delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.order_status === 'cancelled'
                              ? 'bg-rose-100 text-rose-800'
                              : order.order_status === 'shipped'
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {order.order_status.toUpperCase()}
                          </span>
                          {order.cancel_status === 'requested' && order.order_status !== 'cancelled' && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                              Cancel Requested
                            </span>
                          )}
                          {order.cancel_status === 'rejected' && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                              Cancel Declined
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="inline-flex items-center justify-end gap-3">
                          <Link to={`/order-confirmation/${order.order_number}`} className="text-xs font-bold text-slate-900 hover:text-lime-600 underline">
                            Track
                          </Link>
                          {order.order_status !== 'delivered' &&
                            order.order_status !== 'cancelled' &&
                            order.cancel_status !== 'requested' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setCancelReason('Ordered wrong flavour / pack size');
                                  setCancellingOrder(order);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 text-[11px] font-bold transition-colors"
                              >
                                <XCircle className="w-3 h-3" />
                                <span>Cancel Request</span>
                              </button>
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

        {/* 5. RECOMMENDED FLAVOURS FOR YOU */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div>
            <h3 className="font-display font-bold text-base text-slate-950 uppercase tracking-wider">
              Recommended For You
            </h3>
            <p className="text-xs text-slate-400">Quick reorder from active catalogue</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {products.slice(0, 3).map(rec => (
              <div key={rec.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 bg-[#FAFAFA] rounded-xl overflow-hidden flex items-center justify-center border border-slate-100 flex-shrink-0">
                    <img src={rec.gallery?.can || rec.image_url} alt={rec.name} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-900">{rec.name}</h4>
                    <p className="text-[10px] text-slate-500">{rec.flavour}</p>
                    <p className="text-xs font-bold text-slate-950 mt-1">₹{rec.price}</p>
                  </div>
                </div>
                <button
                  onClick={() => addToCart(rec, 1)}
                  className="px-3 py-1.5 rounded-lg bg-slate-950 text-white text-[11px] font-bold hover:bg-slate-800 transition-all"
                >
                  + Reorder
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Cancel Request Toast */}
      {cancelToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-950 text-white px-5 py-3 rounded-2xl shadow-xl border border-slate-800 text-xs font-bold">
          {cancelToast}
        </div>
      )}

      {/* Cancel Request Modal */}
      {cancellingOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display font-extrabold text-lg text-slate-950">
                  Request Order Cancellation
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Order <span className="font-mono font-bold text-slate-900">{cancellingOrder.order_number}</span> · ₹{cancellingOrder.total_amount.toLocaleString()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCancellingOrder(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitCancelRequest} className="space-y-4">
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
                  <option value="Found a better multipack offer">Found a better multipack offer</option>
                  <option value="No longer needed">No longer needed</option>
                </select>
              </div>

              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-800">
                Your cancellation request will be flagged immediately in PULZON Operations for verification and stock restoration.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCancellingOrder(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Keep Order
                </button>
                <button
                  type="submit"
                  disabled={cancelSubmitting}
                  className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold disabled:opacity-50"
                >
                  {cancelSubmitting ? 'Submitting...' : 'Submit Cancel Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
