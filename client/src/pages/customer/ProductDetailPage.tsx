import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Star,
  Check,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Truck,
  RotateCcw,
  Sparkles,
  Zap,
  Droplets,
  Heart,
  Share2,
  Minus,
  Plus
} from 'lucide-react';
import { Product, ProductReview } from '../../types';
import { api } from '../../services/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart, setBuyNowItem } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [loading, setLoading] = useState(true);

  // Review Form State
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Gallery Active View / Zoom
  const [activeImageKey, setActiveImageKey] = useState<'can' | 'lifestyle' | 'fruit' | 'multipack'>('can');

  // Purchase State
  const [quantity, setQuantity] = useState(1);
  const [selectedPackSize, setSelectedPackSize] = useState('Pack of 12 (330ml Cans)');
  const [isWishlisted, setIsWishlisted] = useState(false);

  // Accordion Sections State
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    ingredients: true,
    nutrition: false,
    faq: false,
    shipping: false
  });

  const toggleSection = (sec: string) => {
    setOpenSections(prev => ({ ...prev, [sec]: !prev[sec] }));
  };

  useEffect(() => {
    setLoading(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    api.getProducts({ status: 'active' })
      .then(products => {
        setAllProducts(products);
        const found = products.find(p => p.slug === slug || p.id === slug) || products[0];
        setProduct(found);
        if (found) {
          const savedWish: string[] = JSON.parse(localStorage.getItem('pulzon_wishlist') || '[]');
          setIsWishlisted(savedWish.includes(found.id));
          api.getReviews(found.id).then(setReviews).catch(() => setReviews([]));
        }
      })
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleToggleWishlist = () => {
    if (!product) return;
    const savedWish: string[] = JSON.parse(localStorage.getItem('pulzon_wishlist') || '[]');
    const next = isWishlisted
      ? savedWish.filter(id => id !== product.id)
      : [...new Set([...savedWish, product.id])];
    localStorage.setItem('pulzon_wishlist', JSON.stringify(next));
    setIsWishlisted(!isWishlisted);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingReview(true);
    try {
      const created = await api.createReview({
        product_id: product.id,
        customer_name: user.name || 'PULZON Athlete',
        rating: reviewRating,
        review_title: reviewTitle || 'Verified Tasting Review',
        review_text: reviewText
      });
      setReviews(prev => [created, ...prev]);
      setReviewTitle('');
      setReviewText('');
      setReviewRating(5);
    } catch (err: any) {
      alert(err.message || 'Could not submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading || !product) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-slate-900 animate-spin" />
          <p className="text-xs font-bold text-slate-500 tracking-wider uppercase">Loading Drink Details...</p>
        </div>
      </div>
    );
  }

  // Pack size pricing multipliers
  const packMultiplier = selectedPackSize.includes('24') ? 1.85 : selectedPackSize.includes('Single') ? 0.12 : 1.0;
  const baseDiscountedPrice = product.discount_percent > 0
    ? product.price * (1 - product.discount_percent / 100)
    : product.price;

  const currentUnitPrice = Math.round(baseDiscountedPrice * packMultiplier);
  const currentComparePrice = Math.round(product.compare_price * packMultiplier);

  // 1. ADD TO CART FUNCTION (Keeps customer on page)
  const handleAddToCart = () => {
    addToCart(product, quantity, selectedPackSize);
  };

  // 2. BUY NOW FUNCTION (MUST IMPLEMENT: Proceeds directly to checkout)
  const handleBuyNow = () => {
    setBuyNowItem({
      product,
      quantity,
      packSize: selectedPackSize,
      unitPrice: currentUnitPrice
    });
    navigate('/checkout');
  };

  // Flavour variants list
  const flavourPills = [
    { name: 'Berry Blast', slug: 'pulzon-berry-blast', color: '#8B5CF6' },
    { name: 'Tropical Thunder', slug: 'pulzon-tropical-thunder', color: '#F97316' },
    { name: 'Watermelon Rush', slug: 'pulzon-watermelon-rush', color: '#FB7185' },
    { name: 'Guava Storm', slug: 'pulzon-guava-storm', color: '#F472B6' },
    { name: 'Citrus Voltage', slug: 'pulzon-citrus-voltage', color: '#FACC15' },
    { name: 'PULZON Original', slug: 'pulzon-original', color: '#18181B' }
  ];

  // Gallery items for the 4-Image Grid
  const galleryImages = [
    { key: 'can', label: '1. Isolated Can', src: product.gallery.can || product.image_url },
    { key: 'lifestyle', label: '2. Studio Setting', src: product.gallery.lifestyle || product.image_url },
    { key: 'fruit', label: '3. Botanical Fruits', src: product.gallery.fruit || product.image_url },
    { key: 'multipack', label: '4. 12-Can Multipack', src: product.gallery.multipack || product.image_url }
  ];

  // Related products
  const relatedProducts = allProducts.filter(p => p.id !== product.id).slice(0, 3);

  return (
    <div className="bg-[#FAFAFA] min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb Navigation */}
        <div className="mb-8 flex items-center justify-between text-xs font-semibold text-slate-500">
          <div className="flex items-center gap-2">
            <Link to="/" className="hover:text-slate-900">Home</Link>
            <span>/</span>
            <Link to="/catalog" className="hover:text-slate-900">Catalogue</Link>
            <span>/</span>
            <span className="text-slate-900 font-bold">{product.name}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleWishlist}
              className={`p-2 rounded-full border transition-all ${
                isWishlisted
                  ? 'bg-rose-50 border-rose-200 text-rose-500'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
            </button>
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({ title: product.name, url: window.location.href });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  alert('Product link copied to clipboard!');
                }
              }}
              className="p-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* MAIN PRODUCT DETAIL GRID (Modeled After HI°BRID Layout Reference) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* ========================================================= */}
          {/* LEFT COLUMN: FOUR-IMAGE GRID GALLERY (HI°BRID INFLUENCE) */}
          {/* ========================================================= */}
          <div className="lg:col-span-7 space-y-4">
            {/* Interactive 4-Illustration Category Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex flex-wrap gap-1.5">
                {galleryImages.map((img) => (
                  <button
                    key={img.key}
                    type="button"
                    onClick={() => setActiveImageKey(img.key as any)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                      activeImageKey === img.key
                        ? 'bg-slate-950 text-white shadow-sm'
                        : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {img.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Spotlight Preview */}
            <div className="relative bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-sm aspect-square">
              <img
                src={galleryImages.find(g => g.key === activeImageKey)?.src || product.image_url}
                alt={`${product.name} - ${galleryImages.find(g => g.key === activeImageKey)?.label || ''}`}
                className="w-full h-full object-cover transition-all duration-300"
              />
              <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-extrabold text-slate-900 shadow-md border border-slate-100">
                {galleryImages.find(g => g.key === activeImageKey)?.label} · {product.flavour}
              </div>
            </div>

            {/* Desktop 2x2 Grid of Photography */}
            <div className="grid grid-cols-2 gap-4">
              {galleryImages.map((img, idx) => (
                <div
                  key={img.key}
                  onClick={() => setActiveImageKey(img.key as any)}
                  className={`relative bg-white rounded-3xl overflow-hidden border transition-all duration-300 cursor-pointer group ${
                    activeImageKey === img.key
                      ? 'border-slate-950 shadow-md ring-2 ring-slate-950/10'
                      : 'border-slate-100 hover:border-slate-300 shadow-sm'
                  }`}
                >
                  {/* Aspect Ratio Box */}
                  <div className="aspect-square bg-[#FAFAFA] overflow-hidden">
                    <img
                      src={img.src}
                      alt={`${product.name} - ${img.label}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  {/* Editorial Micro-Label */}
                  <div className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-bold text-slate-700 shadow-sm border border-slate-100">
                    {img.label}
                  </div>
                </div>
              ))}
            </div>

            {/* Quality & Manufacturing Assurance Tag */}
            <div className="p-4 rounded-2xl bg-white border border-slate-100 text-xs text-slate-500 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Editorial Studio Verified • 100% Satin Aluminium Cans</span>
              </div>
              <span className="font-mono text-[11px] text-slate-400">SKU: {product.sku}</span>
            </div>
          </div>

          {/* ========================================================= */}
          {/* RIGHT COLUMN: PRODUCT INFORMATION & PURCHASE ACTIONS     */}
          {/* ========================================================= */}
          <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            {/* Product Header & Rating */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="flex text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400" />
                  ))}
                </div>
                <span className="text-xs font-bold text-slate-900">{product.rating}</span>
                <span className="text-xs text-slate-400 font-medium">
                  ({product.review_count} verified reviews)
                </span>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 ml-auto">
                  ● In Stock ({product.stock_quantity.toLocaleString()} units)
                </span>
              </div>

              <h1 className="text-3xl font-display font-extrabold text-slate-950 tracking-tight">
                {product.name}
              </h1>

              <p className="text-sm text-slate-600 mt-2 leading-relaxed font-normal">
                {product.description}
              </p>
            </div>

            {/* Price Display */}
            <div className="pt-2 pb-4 border-y border-slate-100 flex items-baseline justify-between">
              <div>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-display font-extrabold text-slate-950">
                    ₹{currentUnitPrice.toLocaleString()}
                  </span>
                  {currentComparePrice > currentUnitPrice && (
                    <span className="text-base text-slate-400 line-through">
                      ₹{currentComparePrice.toLocaleString()}
                    </span>
                  )}
                  {product.discount_percent > 0 && (
                    <span className="text-xs font-black px-2 py-0.5 rounded-md bg-rose-50 text-rose-600 border border-rose-200">
                      Save {product.discount_percent}%
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Inclusive of all taxes. Free cold-chain delivery on ₹1,500+.
                </p>
              </div>

              <div className="text-right">
                <span className="text-xs font-bold text-lime-700 bg-lime-100 px-2.5 py-1 rounded-full">
                  ⚡ {product.caffeine_content} Caffeine
                </span>
              </div>
            </div>

            {/* Flavour Variants Selector */}
            <div>
              <div className="flex justify-between items-center mb-2.5">
                <label className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Selected Flavour: <span className="text-slate-500 font-normal">{product.flavour}</span>
                </label>
              </div>

              <div className="flex flex-wrap gap-2">
                {flavourPills.map(f => {
                  const isActive = f.name.toLowerCase() === product.flavour.toLowerCase();
                  return (
                    <Link
                      key={f.slug}
                      to={`/product/${f.slug}`}
                      className={`p-2.5 rounded-xl border text-left flex items-center gap-2 transition-all ${
                        isActive
                          ? 'border-slate-950 bg-slate-50 font-bold text-slate-950 shadow-sm'
                          : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-white'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full flex-shrink-0 shadow-sm border border-black/10"
                        style={{ backgroundColor: f.color }}
                      />
                      <span className="text-[11px] whitespace-nowrap">{f.name}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Pack Size Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                Select Pack Size:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { size: 'Pack of 12 (330ml Cans)', badge: 'Best Seller' },
                  { size: 'Pack of 24 (Bulk Box)', badge: 'Save 15%' },
                  { size: 'Single Can (Trial)', badge: 'Taster' }
                ].map(p => (
                  <button
                    key={p.size}
                    onClick={() => setSelectedPackSize(p.size)}
                    className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                      selectedPackSize === p.size
                        ? 'border-slate-950 bg-slate-950 text-white font-bold shadow-md'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-slate-50'
                    }`}
                  >
                    <span className="text-[10px] font-black uppercase tracking-wider text-lime-400">
                      {p.badge}
                    </span>
                    <span className="text-xs font-semibold leading-tight">{p.size}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center gap-4">
              <label className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Quantity:
              </label>
              <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-xs font-bold text-slate-900">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-200 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* ======================================================== */}
            {/* TWO FULL-WIDTH PURCHASE BUTTONS: ADD TO CART & BUY NOW   */}
            {/* ======================================================== */}
            <div className="space-y-3 pt-2">
              {/* BUTTON 1: ADD TO CART (Keeps customer on page) */}
              <button
                onClick={handleAddToCart}
                className="w-full py-4 rounded-2xl bg-white border-2 border-slate-950 text-slate-950 font-display font-bold text-sm tracking-wider uppercase hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center gap-2 group"
              >
                <span>Add to Cart • ₹{(currentUnitPrice * quantity).toLocaleString()}</span>
              </button>

              {/* BUTTON 2: BUY NOW (Direct checkout without cart detour) */}
              <button
                onClick={handleBuyNow}
                className="w-full py-4 rounded-2xl bg-slate-950 hover:bg-slate-900 text-white font-display font-extrabold text-sm tracking-wider uppercase transition-all shadow-xl shadow-slate-950/15 flex items-center justify-center gap-2 group"
              >
                <span>⚡ Buy Now (Direct Checkout)</span>
              </button>
            </div>

            {/* Shipping & Guarantee Value Props */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] text-slate-600 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-slate-900 flex-shrink-0" />
                <span>Express Cold-Chain Dispatch</span>
              </div>
              <div className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-slate-900 flex-shrink-0" />
                <span>30-Day Taste Satisfaction</span>
              </div>
            </div>

            {/* ======================================================== */}
            {/* EXPANDABLE ACCORDION SECTIONS                            */}
            {/* ======================================================== */}
            <div className="pt-4 border-t border-slate-100 divide-y divide-slate-100 text-xs">
              {/* Section 1: Ingredients & Botanical Formula */}
              <div className="py-3.5">
                <button
                  onClick={() => toggleSection('ingredients')}
                  className="w-full flex justify-between items-center text-left font-bold text-slate-900"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-lime-600" />
                    Ingredients & Botanical Purity
                  </span>
                  {openSections.ingredients ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {openSections.ingredients && (
                  <div className="mt-2.5 text-slate-600 leading-relaxed font-sans pl-6">
                    <p>{product.ingredients}</p>
                    <p className="mt-2 text-slate-500 font-medium">
                      ✓ Non-GMO • 100% Vegan • Gluten-Free • No Artificial Colourings • Sweetened with Pure Stevia & Monk Fruit.
                    </p>
                  </div>
                )}
              </div>

              {/* Section 2: Verified Nutritional Information */}
              <div className="py-3.5">
                <button
                  onClick={() => toggleSection('nutrition')}
                  className="w-full flex justify-between items-center text-left font-bold text-slate-900"
                >
                  <span className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-500" />
                    Verified Nutritional Profile (Per 330ml Can)
                  </span>
                  {openSections.nutrition ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {openSections.nutrition && (
                  <div className="mt-2.5 text-slate-600 pl-6 space-y-1.5 font-mono">
                    <div className="flex justify-between border-b border-slate-100 py-1">
                      <span>Calories</span>
                      <span className="font-bold text-slate-900">{product.nutritional_info?.calories || 5} kcal</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 py-1">
                      <span>Total Sugars</span>
                      <span className="font-bold text-emerald-600">0.0 g (0%)</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 py-1">
                      <span>Natural Green Bean Caffeine</span>
                      <span className="font-bold text-slate-900">{product.caffeine_content}</span>
                    </div>
                    <div className="flex justify-between border-b border-slate-100 py-1">
                      <span>Himalayan Electrolytes (Na/K/Mg/Ca)</span>
                      <span className="font-bold text-slate-900">240 mg</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span>Vitamin B12</span>
                      <span className="font-bold text-slate-900">100% Daily Value</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Section 3: Frequently Asked Questions */}
              <div className="py-3.5">
                <button
                  onClick={() => toggleSection('faq')}
                  className="w-full flex justify-between items-center text-left font-bold text-slate-900"
                >
                  <span className="flex items-center gap-2">
                    ❓ Frequently Asked Questions (FAQ)
                  </span>
                  {openSections.faq ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {openSections.faq && (
                  <div className="mt-2.5 text-slate-600 pl-6 space-y-3 leading-relaxed">
                    <div>
                      <p className="font-bold text-slate-900">Will I experience a sugar crash?</p>
                      <p className="text-slate-500 mt-0.5">
                        Never. PULZON contains zero added sugar. The energy is derived from unroasted green coffee beans and L-Theanine, providing calm, level-headed focus for 4-6 hours.
                      </p>
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Can I drink PULZON before training?</p>
                      <p className="text-slate-500 mt-0.5">
                        Yes. Its formulation contains rapid-absorption electrolytes and natural vasodilators, making it ideal 20-30 minutes prior to intense workouts.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Section 4: Shipping, Cold-Chain & Returns */}
              <div className="py-3.5">
                <button
                  onClick={() => toggleSection('shipping')}
                  className="w-full flex justify-between items-center text-left font-bold text-slate-900"
                >
                  <span className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-sky-600" />
                    Shipping & Returns Policy
                  </span>
                  {openSections.shipping ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
                {openSections.shipping && (
                  <div className="mt-2.5 text-slate-600 pl-6 leading-relaxed font-sans space-y-1">
                    <p>All online orders are packed inside insulated recyclable cartons and dispatched from our 5 regional hubs (Mumbai, Delhi NCR, Bengaluru, Kolkata, Hyderabad).</p>
                    <p>Orders are delivered in 24-48 business hours. We offer a no-questions-asked 30-day refund if the flavour does not exceed your expectations.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* CUSTOMER RATINGS & VERIFIED REVIEWS (LIVE POSTGRESQL)     */}
        {/* ========================================================= */}
        <div className="mt-20 pt-14 border-t border-slate-200 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-lg font-display font-black text-slate-950">Write a Review</h3>
            <p className="text-xs text-slate-500">Share your experience with {product.name}. Saved directly to PostgreSQL.</p>

            <form onSubmit={handleSubmitReview} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map(n => (
                    <button
                      type="button"
                      key={n}
                      onClick={() => setReviewRating(n)}
                      className="p-1.5 rounded-lg bg-slate-50 hover:bg-amber-50 border border-slate-200"
                    >
                      <Star className={`w-4 h-4 ${n <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Review Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Clean focus without jitters"
                  value={reviewTitle}
                  onChange={e => setReviewTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Your Review</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Taste profile, energy smoothness, hydration feel..."
                  value={reviewText}
                  onChange={e => setReviewText(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white font-bold uppercase tracking-wider text-xs"
              >
                {submittingReview ? 'Submitting...' : 'Submit Verified Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-display font-black text-slate-950">
                Customer Ratings & Reviews ({reviews.length})
              </h3>
              <span className="text-xs font-bold text-amber-600">★ {product.rating} Average</span>
            </div>

            {reviews.length === 0 ? (
              <div className="bg-white p-8 rounded-3xl border border-slate-100 text-xs text-slate-500">
                No reviews yet for this flavour — be the first to review!
              </div>
            ) : (
              <div className="space-y-3">
                {reviews.map(rev => (
                  <div key={rev.id} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm space-y-2">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="font-bold text-sm text-slate-900">{rev.customer_name}</span>
                        <span className="ml-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                          Verified
                        </span>
                      </div>
                      <div className="flex">
                        {[...Array(rev.rating)].map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs font-bold text-slate-800">{rev.review_title}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{rev.review_text}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* RELATED PRODUCTS SECTION BENEATH PRODUCT DETAILS          */}
        {/* ========================================================= */}
        <div className="mt-24 pt-16 border-t border-slate-200">
          <div className="flex justify-between items-end mb-8">
            <div>
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Complete Your Selection</span>
              <h3 className="text-2xl font-display font-black text-slate-950 mt-1">
                You May Also Enjoy
              </h3>
            </div>
            <Link to="/catalog" className="text-xs font-bold text-slate-900 hover:text-lime-600">
              Browse All Flavours →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {relatedProducts.map(rel => (
              <div key={rel.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex flex-col justify-between group">
                <Link to={`/product/${rel.slug}`} className="mb-4 aspect-square w-full rounded-2xl overflow-hidden bg-[#FAFAFA] border border-slate-100 flex justify-center items-center group-hover:scale-[1.02] transition-transform">
                  <img src={rel.gallery?.can || rel.image_url} alt={rel.name} className="w-full h-full object-cover" />
                </Link>
                <div className="pt-4 border-t border-slate-100">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    {rel.flavour}
                  </span>
                  <Link to={`/product/${rel.slug}`} className="block mt-1">
                    <h4 className="font-display font-bold text-base text-slate-900 group-hover:text-lime-600 transition-colors">
                      {rel.name}
                    </h4>
                  </Link>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="font-display font-bold text-base text-slate-900">
                      ₹{rel.price.toLocaleString()}
                    </span>
                    <button
                      onClick={() => addToCart(rel, 1)}
                      className="px-3 py-1.5 rounded-lg bg-slate-950 text-white text-xs font-bold hover:bg-slate-800 transition-all"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
