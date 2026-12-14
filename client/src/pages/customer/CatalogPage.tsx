import React, { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Search, Filter, Star, ArrowUpDown, Sparkles, CheckCircle2 } from 'lucide-react';
import { Product } from '../../types';
import { api } from '../../services/api';
import { useCart } from '../../context/CartContext';

export const CatalogPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>(searchParams.get('category') || 'All');
  const [selectedFlavour, setSelectedFlavour] = useState<string>(searchParams.get('flavour') || 'All');
  const [sortBy, setSortBy] = useState<string>('featured');

  const { addToCart, setBuyNowItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    api.getProducts({
      category: selectedCategory !== 'All' ? selectedCategory : undefined,
      flavour: selectedFlavour !== 'All' ? selectedFlavour : undefined,
      search: searchQuery || undefined,
      status: 'active'
    })
      .then(res => setProducts(res))
      .catch(err => console.error('Error fetching catalogue:', err))
      .finally(() => setLoading(false));
  }, [selectedCategory, selectedFlavour, searchQuery]);

  const sortedProducts = [...products].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return b.review_count - a.review_count;
  });

  const flavours = [
    'All',
    'Berry Blast',
    'Tropical Thunder',
    'Watermelon Rush',
    'Guava Storm',
    'Citrus Voltage',
    'PULZON Original'
  ];

  const categories = ['All', 'Core Performance', 'Botanical Wellness', 'Hydration Recovery'];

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

  return (
    <div className="bg-[#FAFAFA] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Breadcrumb & Title */}
        <div className="mb-8 space-y-2">
          <div className="text-xs font-semibold text-slate-500 flex items-center gap-2">
            <Link to="/" className="hover:text-slate-900">Home</Link>
            <span>/</span>
            <span className="text-slate-900 font-bold">Catalogue</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-black text-slate-950">
            PULZON Flavour Collection
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Real aluminium matte-satin cans engineered with natural botanical caffeine, zero sugar, and essential electrolytes.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-100 shadow-sm mb-10 space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Box */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search flavour, ingredient, or SKU..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-xs rounded-2xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-slate-900 transition-colors"
              />
            </div>

            {/* Sorting */}
            <div className="flex items-center gap-2 w-full md:w-auto justify-end">
              <span className="text-xs font-semibold text-slate-500 whitespace-nowrap">Sort By:</span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                className="text-xs font-bold text-slate-800 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 focus:outline-none"
              >
                <option value="featured">Most Popular</option>
                <option value="rating">Highest Rated (★)</option>
                <option value="price-low">Price: Low to High</option>
                <option value="price-high">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Category:</span>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
                  selectedCategory === cat
                    ? 'bg-slate-950 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Flavour Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Flavours:</span>
            {flavours.map(f => (
              <button
                key={f}
                onClick={() => setSelectedFlavour(f)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  selectedFlavour === f
                    ? 'bg-lime-400 text-slate-950 font-bold shadow-sm'
                    : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Product Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-96 rounded-3xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center border border-slate-100 space-y-3">
            <p className="text-4xl">🔍</p>
            <h3 className="font-display font-bold text-xl text-slate-900">No matching drinks found</h3>
            <p className="text-sm text-slate-500">Try clearing filters or search terms.</p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedFlavour('All');
                setSearchQuery('');
              }}
              className="px-6 py-2.5 rounded-full bg-slate-900 text-white text-xs font-bold uppercase tracking-wider"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {sortedProducts.map(product => {
              const effectivePrice = product.discount_percent > 0
                ? product.price * (1 - product.discount_percent / 100)
                : product.price;

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                >
                  {/* Top Badges */}
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                      {product.flavour}
                    </span>
                    {product.discount_percent > 0 ? (
                      <span className="text-[11px] font-black px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200">
                        {product.discount_percent}% OFF
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                        In Stock
                      </span>
                    )}
                  </div>

                  {/* Can Visual */}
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

                  {/* Info and Purchase */}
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
                        <span className="text-[10px] text-slate-400">{product.pack_size}</span>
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
      </div>
    </div>
  );
};

