import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, User, ShieldAlert, Sparkles, Droplets, Zap } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { cartCount, setIsCartOpen, toastMessage } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      {/* Top Banner */}
      <div className="bg-slate-900 text-white text-xs py-2 px-4 text-center font-medium flex items-center justify-center gap-2 tracking-wide">
        <span className="inline-block w-2 h-2 rounded-full bg-lime-400 animate-pulse"></span>
        <span>FUEL BEYOND LIMITS • Complimentary Express Cold-Chain Shipping on Orders Above ₹1,500</span>
      </div>

      {/* Main Navigation */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Brand Logo & Slogan */}
          <Link to="/" className="flex items-center gap-3.5 group">
            <div className="w-12 h-12 rounded-xl bg-slate-950 p-1.5 shadow-sm flex items-center justify-center border border-slate-800 transition-transform group-hover:scale-105">
              <img src="/pulzon-logo.png" alt="PULZON Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-extrabold text-2xl tracking-wider text-slate-950 flex items-center gap-1">
                PULZON<span className="text-lime-500 font-black">⚡</span>
              </span>
              <span className="text-[9px] font-bold text-slate-500 tracking-widest uppercase">
                FUEL BEYOND LIMITS
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-700">
            <Link to="/catalog" className="hover:text-slate-950 transition-colors py-1 relative">
              Shop Flavours
            </Link>
            <Link to="/catalog?category=Core%20Performance" className="hover:text-slate-950 transition-colors py-1">
              Core Performance
            </Link>
            <Link to="/catalog?category=Botanical%20Wellness" className="hover:text-slate-950 transition-colors py-1">
              Botanical Wellness
            </Link>
            <Link to="/portal" className="hover:text-slate-950 transition-colors py-1 flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-sky-500" />
              Hydration Tracker
            </Link>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center gap-3 sm:gap-4">
            {/* Navigate to Admin Dashboard (enforces admin auth inside AdminLayout) */}
            <button
              onClick={() => navigate('/admin')}
              title="Enterprise BI Admin Portal"
              className="hidden lg:flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-all"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-purple-600" />
              <span>Admin BI</span>
            </button>

            {/* Customer Account */}
            <Link
              to="/portal"
              title={isAuthenticated ? `Signed in as ${user.name}` : 'Customer Account & Sign In'}
              className="p-2.5 rounded-full hover:bg-slate-100 text-slate-700 hover:text-slate-950 transition-colors relative"
            >
              <User className="w-5 h-5" />
              {isAuthenticated && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white" />
              )}
            </Link>

            {/* Shopping Cart Button */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2.5 rounded-full bg-slate-900 text-white hover:bg-slate-800 transition-all shadow-sm flex items-center justify-center group"
            >
              <ShoppingBag className="w-5 h-5 transition-transform group-hover:scale-110" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-lime-400 text-slate-950 font-black text-xs w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-bounce">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-950 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-3 border border-slate-800 animate-slide-up">
          <div className="w-6 h-6 rounded-full bg-lime-400 text-slate-950 flex items-center justify-center font-bold text-xs">
            ✓
          </div>
          <p className="text-sm font-semibold">{toastMessage}</p>
        </div>
      )}
    </>
  );
};
