﻿import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles, ShieldCheck, Zap, Droplets, CheckCircle2, ChevronRight, Star } from 'lucide-react';
import { Product } from '../../types';
import { api } from '../../services/api';
import { useCart } from '../../context/CartContext';

export const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { addToCart, setBuyNowItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    api.getProducts({ status: 'active' })
      .then(res => setProducts(res))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleQuickBuy = (product: Product, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const effectivePrice = product.discount_percent > 0
      ? product.price * (1 - product.discount_percent / 100)
      : product.price;

    setBuyNowItem({
      product,
      quantity: 1,
      packSize: product.pack_size || 'Pack of 12 (330ml)',
      unitPrice: effectivePrice
    });
    navigate('/checkout');
  };

  const heroProduct = products.find(p => p.slug === 'pulzon-original') || products[0];

  return (
    <div className="bg-[#FAFAFA] min-h-screen">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-32 border-b border-slate-100 bg-gradient-to-b from-white via-slate-50 to-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 text-white text-xs font-semibold shadow-sm">
                <span className="w-2 h-2 rounded-full bg-lime-400 animate-ping"></span>
                <span className="text-lime-300 font-bold">NEW COLLECTION</span>
                <span className="text-slate-400">|</span>
                <span>Pastel Satin Aluminium Edition</span>
              </div>

              <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl text-slate-950 tracking-tight leading-[1.08]">
                Clean energy engineered for{' '}
                <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-lime-600 via-emerald-600 to-sky-600">
                  peak performance.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl font-normal leading-relaxed">
                PULZON transcends traditional harsh energy drinks with a sophisticated botanical wellness formula. 160mg clean green coffee bean caffeine, Himalayan electrolytes, zero sugar, and no crashes.
              </p>

              {/* Slogan Pill */}
              <div className="flex items-center gap-3">
                <div className="px-3.5 py-1 rounded-md bg-lime-400/20 text-lime-800 border border-lime-400/40 font-mono text-xs font-black tracking-widest">
                  FUEL BEYOND LIMITS.
                </div>
                <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
                  <span className="text-amber-500">★★★★★</span>
                  <span className="font-bold text-slate-800">4.9/5</span> (1,740+ verified athletes & founders)
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 flex flex-wrap gap-4 items-center">
                <Link
                  to="/catalog"
                  className="px-8 py-4 rounded-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-sm tracking-wider uppercase transition-all shadow-xl shadow-slate-950/15 flex items-center gap-3 group"
                >
                  <span>Shop Flavours</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1 text-lime-400" />
                </Link>
                {heroProduct && (
                  <button
                    onClick={(e) => handleQuickBuy(heroProduct, e)}
                    className="px-7 py-4 rounded-full bg-white hover:bg-slate-100 text-slate-900 border border-slate-200 font-bold text-sm transition-all shadow-sm"
                  >
                    Quick Order Original (12-Pack)
                  </button>
                )}
              </div>

              {/* Trust Badges */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-200/60 max-w-xl text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>100% Zero Sugar</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Green Coffee Caffeine</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Himalayan Minerals</span>
                </div>
              </div>
            </div>

            {/* Right Can Showcase with Floating Pastel Aura */}
            <div className="lg:col-span-5 relative flex justify-center items-center">
              <div className="absolute w-80 h-80 rounded-full bg-gradient-to-tr from-lime-200/40 via-sky-200/30 to-purple-200/40 blur-3xl -z-10 animate-pulse"></div>

              {heroProduct && (
                <div className="relative group max-w-sm w-full">
                  {/* Editorial Studio Showcase Frame */}
                  <Link
                    to={`/product/${heroProduct.slug}`}
                    className="block relative aspect-square rounded-[2.25rem] overflow-hidden bg-[#FAFAFA] shadow-2xl border border-slate-100 transition-transform duration-500 group-hover:scale-[1.03]"
                  >
                    <img
                      src={heroProduct.gallery?.can || heroProduct.image_url}
                      alt={heroProduct.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  {/* Floating Micro-Badge */}
                  <div className="absolute top-12 -left-4 bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-slate-100 hidden sm:flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-lime-400 text-slate-950 flex items-center justify-center font-black">
                      ⚡
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">Velocity Matrix</p>
                      <p className="text-[10px] text-slate-500">180mg Natural • Zero Crash</p>
                    </div>
                  </div>

                  <div className="absolute bottom-16 -right-4 bg-white/90 backdrop-blur-md p-3 rounded-2xl shadow-xl border border-slate-100 hidden sm:flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-500 text-white flex items-center justify-center font-bold">
                      💧
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900">Cellular Hydration</p>
                      <p className="text-[10px] text-slate-500">4 Essential Electrolytes</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. FLAVOUR COLLECTION STRIP */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-12 gap-4">
          <div>
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Initial Release</span>
            <h2 className="text-3xl sm:text-4xl font-display font-extrabold text-slate-950 mt-1">
              The Six Signature Expressions
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Every flavour features a custom matte-satin aluminium finish, genuine natural extracts, and balanced electrolytes.
            </p>
          </div>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 hover:text-lime-600 transition-colors"
          >
            <span>View Full Catalogue</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* + Products Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-96 rounded-3xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {products.map(product => {
              const effectivePrice = product.discount_percent > 0
                ? product.price * (1 - product.discount_percent / 100)
                : product.price;

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                >
                  {/* Top Badges */}
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                      {product.flavour}
                    </span>
                    {product.discount_percent > 0 ? (
                      <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200">
                        {product.discount_percent}% OFF
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                        ● In Stock
                      </span>
                    )}
                  </div>

                  {/* Can Visual Thumbnail */}
                  <Link
                    to={`/product/${product.slug}`}
                    className="mt-3 mb-4 aspect-square w-full rounded-2xl bg-[#FAFAFA] flex justify-center items-center relative overflow-hidden group-hover:scale-[1.02] transition-transform duration-300 border border-slate-100"
                  >
                    <img
                      src={product.gallery?.can || product.image_url}
                      alt={product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  {/* Product Details & Actions */}
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-xs">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span className="font-bold text-slate-900">{product.rating}</span>
                        <span className="text-slate-400">({product.review_count})</span>
                      </div>
                      <span className="text-xs font-semibold text-slate-500">{product.caffeine_content} Caffeine</span>
                    </div>

                    <Link to={`/product/${product.slug}`} className="block">
                      <h3 className="font-display font-bold text-lg text-slate-950 group-hover:text-slate-700 transition-colors">
                        {product.name}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-1 mt-0.5">
                        {product.short_description}
                      </p>
                    </Link>

                    {/* Price & Action Buttons */}
                    <div className="pt-2 flex items-center justify-between">
                      <div>
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-display font-extrabold text-xl text-slate-950">
                            ₹{effectivePrice % 1 === 0
                              ? effectivePrice.toLocaleString('en-IN')
                              : effectivePrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">/ can</span>
                          {product.compare_price > effectivePrice && (
                            <span className="text-xs text-slate-400 line-through ml-1">
                              ₹{product.compare_price.toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-400">{product.pack_size || '12 x 330ml Cans'}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => addToCart(product, 1)}
                          title="Add to cart (stays on page)"
                          className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold transition-all"
                        >
                          + Cart
                        </button>
                        <button
                          onClick={(e) => handleQuickBuy(product, e)}
                          title="Buy Now (Direct Checkout)"
                          className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm flex items-center gap-1"
                        >
                          <span>Buy Now</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. PRODUCT FORMULATION & WELLNESS STANDARDS */}
      <section className="py-20 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-black text-lime-600 uppercase tracking-widest">
              Scientific Bio-Harmonization
            </span>
            <h2 className="text-3xl sm:text-4xl font-display font-black text-slate-950">
              Formulated to elevate without compromise.
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Unlike generic energy drinks saturated with high-fructose corn syrups and synthetic taurine spikes, PULZON delivers sustained endurance and cognitive serenity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-lime-100 text-lime-800 flex items-center justify-center font-bold text-xl">
                ⚡
              </div>
              <h3 className="font-display font-bold text-xl text-slate-950">
                Organic Green Coffee Caffeine
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Extracted from unroasted organic coffee beans paired with 100mg L-Theanine to create a smooth, jitter-free focus plateau lasting 4-6 hours.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-800 flex items-center justify-center font-bold text-xl">
                💧
              </div>
              <h3 className="font-display font-bold text-xl text-slate-950">
                Quad-Electrolyte Cellular Matrix
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Formulated with bio-available Potassium, Himalayan Pink Sodium, Magnesium Citrate, and Calcium for rapid intracellular hydration during high-output sessions.
              </p>
            </div>

            <div className="p-8 rounded-3xl bg-slate-50 border border-slate-100 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold text-xl">
                🌿
              </div>
              <h3 className="font-display font-bold text-xl text-slate-950">
                Active Botanical Adaptogens
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Fortified with pure KSM-66 Ashwagandha, Panax Ginseng, and Vitamin B-Complex to naturally mitigate cortisol fatigue under rigorous training stress.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PROMOTIONAL BANNER */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-950 text-white p-8 sm:p-12 lg:p-16 relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-xl z-10">
            <span className="text-xs font-black text-lime-400 uppercase tracking-widest">
              Direct-to-Consumer Guarantee
            </span>
            <h3 className="font-display font-black text-3xl sm:text-4xl text-white">
              Cold-Chain Delivered Fresh to Your Doorstep.
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              Order any 2 multipacks and receive complimentary express refrigerated logistics from our 5 regional temperature-controlled fulfillment hubs.
            </p>
            <div className="pt-2 flex items-center gap-4">
              <Link
                to="/catalog"
                className="px-6 py-3 rounded-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all"
              >
                Build Your Pack
              </Link>
            </div>
          </div>

          <div className="z-10 flex items-center gap-3 sm:gap-4">
            {products.slice(0, 3).map((bannerProd, idx) => (
              <Link
                key={bannerProd.id}
                to={`/product/${bannerProd.slug}`}
                className={`block rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-white transition-transform hover:scale-105 ${
                  idx === 0
                    ? 'w-28 h-28 sm:w-36 sm:h-36 -rotate-6'
                    : idx === 1
                    ? 'w-32 h-32 sm:w-44 sm:h-44 z-10'
                    : 'w-28 h-28 sm:w-36 sm:h-36 rotate-6'
                }`}
              >
                <img
                  src={bannerProd.gallery?.multipack || bannerProd.gallery?.can || bannerProd.image_url}
                  alt={bannerProd.name}
                  className="w-full h-full object-cover"
                />
              </Link>
            ))}
          </div>

          {/* Background Decorative Rings */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full border border-slate-800 pointer-events-none"></div>
          <div className="absolute bottom-0 left-1/3 -mb-20 w-80 h-80 rounded-full border border-slate-800 pointer-events-none"></div>
        </div>
      </section>
    </div>
  );
};
