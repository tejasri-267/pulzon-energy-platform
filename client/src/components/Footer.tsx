import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, ShieldCheck, Heart, Leaf } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-slate-400 pt-16 pb-12 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-slate-800">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-900 p-1 flex items-center justify-center border border-slate-800">
                <img src="/pulzon-logo.png" alt="PULZON" className="w-full h-full object-contain" />
              </div>
              <span className="font-display font-black text-xl text-white tracking-widest">
                PULZON<span className="text-lime-400">⚡</span>
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              PULZON is an uncompromising fusion of clean functional energy and modern botanical wellness. Engineered without artificial junk, powered by 100% organic green coffee caffeine and Himalayan mineral electrolytes.
            </p>
            <div className="text-xs font-bold text-lime-400 tracking-wider">
              FUEL BEYOND LIMITS.
            </div>
          </div>

          {/* Clean Flavours */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 font-display">
              Flavour Collection
            </h4>
            <ul className="space-y-2.5 text-xs">
              <li><Link to="/product/pulzon-original" className="hover:text-white transition-colors">PULZON Original</Link></li>
              <li><Link to="/product/pulzon-berry-blast" className="hover:text-white transition-colors">Berry Blast (Wild Acai)</Link></li>
              <li><Link to="/product/pulzon-tropical-thunder" className="hover:text-white transition-colors">Tropical Thunder (Mango Peach)</Link></li>
              <li><Link to="/product/pulzon-watermelon-rush" className="hover:text-white transition-colors">Watermelon Rush (Sage Mint)</Link></li>
              <li><Link to="/product/pulzon-guava-storm" className="hover:text-white transition-colors">Guava Storm (Botanical)</Link></li>
              <li><Link to="/product/pulzon-citrus-voltage" className="hover:text-white transition-colors">Citrus Voltage (Bergamot)</Link></li>
            </ul>
          </div>

          {/* Pure Promise */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 font-display">
              Wellness Standards
            </h4>
            <ul className="space-y-3 text-xs">
              <li className="flex items-center gap-2">
                <Leaf className="w-4 h-4 text-lime-400 flex-shrink-0" />
                <span>Zero Sugar & 100% Naturally Sweetened</span>
              </li>
              <li className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                <span>Clean Green Bean Caffeine — No Crash</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-400 flex-shrink-0" />
                <span>Infinitely Recyclable Aluminium Cans</span>
              </li>
              <li className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-rose-400 flex-shrink-0" />
                <span>Gluten-Free, Vegan & Non-GMO</span>
              </li>
            </ul>
          </div>

          {/* Quick Access */}
          <div>
            <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 font-display">
              Enterprise Access
            </h4>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Official B2B gym chain, sports club, and collegiate distributor operations.
            </p>
            <div className="space-y-2">
              <Link
                to="/admin"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-all"
              >
                <span>Launch BI Admin Dashboard</span>
                <span>→</span>
              </Link>
              <p className="text-[10px] text-slate-500">
                Connected to Supabase PostgreSQL single source of truth.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 PULZON Beverage Co. All rights reserved. Fuel Beyond Limits.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-slate-400">Privacy Policy</a>
            <a href="#" className="hover:text-slate-400">Terms of Service</a>
            <a href="#" className="hover:text-slate-400">Distributor Portal</a>
            <a href="#" className="hover:text-slate-400">Lab Nutritional Testing</a>
          </div>
        </div>
      </div>
    </footer>
  );
};
