import React, { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Layers,
  Boxes,
  ShoppingCart,
  Users,
  Truck,
  TrendingUp,
  BarChart2,
  FileSpreadsheet,
  MessageSquare,
  Activity,
  Settings,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Search,
  LogOut,
  Lock,
  Radio
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { supabaseClient, isSupabaseClientConfigured } from '../../lib/supabase';
import { SystemHealth } from '../../types';

interface SearchResultItem {
  type: 'Product' | 'Order' | 'Customer';
  title: string;
  subtitle: string;
  path: string;
}

export const AdminLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [dbHealth, setDbHealth] = useState<SystemHealth['database'] | null>(null);
  const [realtimeConnected, setRealtimeConnected] = useState(false);
  const [lastRealtimeEvent, setLastRealtimeEvent] = useState<string | null>(null);

  // Admin Login Form State
  const [email, setEmail] = useState('admin@pulzon.in');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  // Global Top Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResultItem[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const { user, role, isAuthenticated, loading: authLoading, signIn, demoLogin, signOut } = useAuth();

  useEffect(() => {
    api.getHealth()
      .then(res => setDbHealth(res.database))
      .catch(() => setDbHealth(null));
  }, []);

  // Supabase Realtime Live Subscriptions (Orders, Inventory, Products)
  useEffect(() => {
    if (!isAuthenticated || role !== 'admin' || !isSupabaseClientConfigured || !supabaseClient) {
      return;
    }

    const channel = supabaseClient
      .channel('pulzon-admin-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        setLastRealtimeEvent(`Order update @ ${new Date().toLocaleTimeString()}`);
        window.dispatchEvent(new CustomEvent('pulzon:realtime-update', { detail: { table: 'orders' } }));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inventory' }, () => {
        setLastRealtimeEvent(`Inventory sync @ ${new Date().toLocaleTimeString()}`);
        window.dispatchEvent(new CustomEvent('pulzon:realtime-update', { detail: { table: 'inventory' } }));
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, () => {
        setLastRealtimeEvent(`Product sync @ ${new Date().toLocaleTimeString()}`);
        window.dispatchEvent(new CustomEvent('pulzon:realtime-update', { detail: { table: 'products' } }));
      })
      .subscribe((status) => {
        setRealtimeConnected(status === 'SUBSCRIBED');
      });

    return () => {
      supabaseClient?.removeChannel(channel);
      setRealtimeConnected(false);
    };
  }, [isAuthenticated, role]);

  // Global search across products, orders, customers
  useEffect(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !isAuthenticated || role !== 'admin') {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const [prods, orders, custs] = await Promise.all([
          api.getProducts({ search: q }),
          api.getOrders(),
          api.getCustomers()
        ]);

        const matches: SearchResultItem[] = [
          ...prods.slice(0, 3).map(p => ({
            type: 'Product' as const,
            title: p.name,
            subtitle: `${p.sku} • ₹${p.price} • ${p.stock_quantity.toLocaleString()} cans`,
            path: '/admin/products'
          })),
          ...orders
            .filter(o => o.order_number.toLowerCase().includes(q) || o.customer_name.toLowerCase().includes(q))
            .slice(0, 3)
            .map(o => ({
              type: 'Order' as const,
              title: `${o.order_number} — ${o.customer_name}`,
              subtitle: `₹${o.total_amount.toLocaleString()} • ${o.order_status}`,
              path: '/admin/orders'
            })),
          ...custs
            .filter(c => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q))
            .slice(0, 3)
            .map(c => ({
              type: 'Customer' as const,
              title: c.name,
              subtitle: `${c.email} • ₹${c.total_spent.toLocaleString()}`,
              path: '/admin/customers'
            }))
        ];
        setSearchResults(matches);
        setSearchOpen(true);
      } catch {
        setSearchResults([]);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [searchQuery, isAuthenticated, role]);

  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setSigningIn(true);
    setAuthError(null);
    try {
      const profile = await signIn(email, password);
      if (profile.role !== 'admin') {
        setAuthError('Signed-in account does not have Administrator privileges.');
      }
    } catch (err: any) {
      setAuthError(err.message || 'Sign in failed');
    } finally {
      setSigningIn(false);
    }
  };

  const handleDemoAdminLogin = async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await demoLogin('admin');
    } catch (err: any) {
      setAuthError(err.message || 'Demo admin login failed');
    } finally {
      setSigningIn(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-slate-900 animate-spin" />
      </div>
    );
  }

  // Enforce Real Admin Authentication Gate
  if (!isAuthenticated || role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6">
        <div className="bg-white max-w-md w-full rounded-3xl border border-slate-200 shadow-xl p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-950 p-1.5 flex items-center justify-center border border-slate-800">
              <img src="/pulzon-logo.png" alt="PULZON" className="w-full h-full object-contain" />
            </div>
            <div>
              <h1 className="font-display font-black text-xl text-slate-950">PULZON BI Admin</h1>
              <p className="text-xs text-slate-500">Protected Enterprise Operations Portal</p>
            </div>
          </div>

          {isAuthenticated && role !== 'admin' && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              Signed in as <strong>{user.email}</strong> (Customer role). Administrator role is required to access BI management.
            </div>
          )}

          {authError && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
              {authError}
            </div>
          )}

          <form onSubmit={handleAdminSignIn} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-950"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                placeholder="Enter admin password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-slate-950"
              />
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="w-full py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
            >
              <Lock className="w-3.5 h-3.5 text-lime-400" />
              <span>{signingIn ? 'Verifying Credentials...' : 'Sign In to Admin BI'}</span>
            </button>
          </form>

          <div className="pt-4 border-t border-slate-100 space-y-3">
            <button
              type="button"
              onClick={handleDemoAdminLogin}
              disabled={signingIn}
              className="w-full py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-extrabold transition-all flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Demo Admin Quick Sign-In (Supabase Auth)</span>
            </button>
            <Link
              to="/"
              className="block text-center text-xs text-slate-500 hover:text-slate-900 font-semibold"
            >
              ← Return to Customer Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems = [
    { label: 'Overview', path: '/admin', icon: LayoutDashboard },
    { label: 'Products', path: '/admin/products', icon: Package },
    { label: 'Flavour Management', path: '/admin/flavours', icon: Layers },
    { label: 'Inventory', path: '/admin/inventory', icon: Boxes },
    { label: 'Orders', path: '/admin/orders', icon: ShoppingCart },
    { label: 'Customers', path: '/admin/customers', icon: Users },
    { label: 'Distributors', path: '/admin/distributors', icon: Truck },
    { label: 'Sales Analytics', path: '/admin/analytics', icon: TrendingUp },
    { label: 'Product Performance', path: '/admin/performance', icon: BarChart2 },
    { label: 'Reports', path: '/admin/reports', icon: FileSpreadsheet },
    { label: 'Customer Feedback', path: '/admin/feedback', icon: MessageSquare },
    { label: 'Cloud/System Health', path: '/admin/health', icon: Activity },
    { label: 'Settings', path: '/admin/settings', icon: Settings },
  ];

  const initials = user.name
    .split(' ')
    .map(n => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-slate-800 flex">
      {/* 1. COLLAPSIBLE SIDEBAR */}
      <aside
        className={`bg-white border-r border-slate-200 transition-all duration-300 flex flex-col justify-between z-30 sticky top-0 h-screen ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="overflow-y-auto">
          {/* Brand Header */}
          <div className="h-20 px-4 flex items-center justify-between border-b border-slate-100">
            {!collapsed && (
              <Link to="/admin" className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-950 p-1 flex items-center justify-center border border-slate-800 shadow-sm flex-shrink-0">
                  <img src="/pulzon-logo.png" alt="PULZON" className="w-full h-full object-contain" />
                </div>
                <div>
                  <h1 className="font-display font-extrabold text-base tracking-wider text-slate-900 leading-none">
                    PULZON<span className="text-lime-500"> BI</span>
                  </h1>
                  <span className="text-[10px] font-bold text-purple-700 tracking-wider uppercase">
                    BI Enterprise
                  </span>
                </div>
              </Link>
            )}

            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors mx-auto"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              const Icon = item.icon;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-slate-950 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                  } ${collapsed ? 'justify-center px-0' : ''}`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-lime-400' : 'text-slate-400'}`} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/50 space-y-2">
          <button
            onClick={() => navigate('/')}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 shadow-sm transition-all ${
              collapsed ? 'justify-center' : 'justify-between'
            }`}
            title="View Customer Storefront"
          >
            <div className="flex items-center gap-2 truncate">
              <ExternalLink className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              {!collapsed && <span>Customer Store</span>}
            </div>
            {!collapsed && <span className="text-[10px] text-slate-400">Open</span>}
          </button>

          <button
            onClick={async () => {
              await signOut();
              navigate('/');
            }}
            className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 border border-transparent hover:border-rose-200 transition-all ${
              collapsed ? 'justify-center' : ''
            }`}
            title="Sign Out"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* 2. MAIN ADMIN CONTENT CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="h-20 bg-white border-b border-slate-200 sticky top-0 z-20 px-6 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Global Search Bar */}
            <div className="relative hidden md:block w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onFocus={() => searchResults.length > 0 && setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 180)}
                placeholder="Search SKUs, orders, customers..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-slate-900"
              />
              {searchOpen && searchResults.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-50">
                  {searchResults.map((res, idx) => (
                    <button
                      key={idx}
                      onMouseDown={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        navigate(res.path);
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-slate-50 border-b border-slate-100 last:border-0"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 truncate">{res.title}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 ml-2">
                          {res.type}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{res.subtitle}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className={`hidden sm:flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-lg border ${
              dbHealth?.supabase_configured
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-amber-50 text-amber-800 border-amber-200'
            }`}>
              <span className={`w-2 h-2 rounded-full animate-pulse ${
                dbHealth?.supabase_configured ? 'bg-emerald-500' : 'bg-amber-500'
              }`}></span>
              <span>
                {dbHealth
                  ? dbHealth.supabase_configured
                    ? 'Supabase PostgreSQL: CONNECTED'
                    : 'Local JSON Store: ACTIVE'
                  : 'Checking Database...'}
              </span>
            </div>

            {realtimeConnected && (
              <div
                title={lastRealtimeEvent || 'Subscribed to Supabase Realtime'}
                className="hidden xl:flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-200"
              >
                <Radio className="w-3 h-3 animate-pulse" />
                <span>{lastRealtimeEvent || 'Realtime Live'}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/admin/health"
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold border border-slate-200 transition-colors"
            >
              <Activity className="w-3.5 h-3.5 text-lime-600" />
              <span>System Health</span>
            </Link>

            <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
              <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-xs">
                {initials || 'AD'}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-900 leading-none">{user.name}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">{user.email}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Page Routed Body */}
        <main className="flex-1 p-6 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
