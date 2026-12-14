import React, { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Image as ImageIcon,
  ExternalLink,
  Upload,
  X,
  AlertCircle,
  Eye
} from 'lucide-react';
import { Product } from '../../types';
import { api } from '../../services/api';

type GallerySlot = 'can' | 'lifestyle' | 'fruit' | 'multipack';

const GALLERY_SLOTS: { key: GallerySlot; label: string; badge: string; helper: string }[] = [
  { key: 'can', label: '1. Isolated Can', badge: 'Isolated Can', helper: 'Primary slim aluminium can portrait' },
  { key: 'lifestyle', label: '2. Studio Setting', badge: 'Studio Setting', helper: 'Editorial pedestal / marble environment' },
  { key: 'fruit', label: '3. Botanical Fruits / Ingredients', badge: 'Botanicals', helper: 'Real fruit & natural botanical photography' },
  { key: 'multipack', label: '4. 12-Can Multipack', badge: '12-Pack', helper: 'Retail carton packaging view' }
];

const DEFAULT_GALLERY = {
  can: '/images/products/pulzon-original/can.jpg',
  lifestyle: '/images/products/pulzon-original/lifestyle.jpg',
  fruit: '/images/products/pulzon-original/fruit.jpg',
  multipack: '/images/products/pulzon-original/multipack.jpg'
};

export const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modal State for Add / Edit & 4-Photo Gallery Preview
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [inspectingProduct, setInspectingProduct] = useState<Product | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    flavour: '',
    category: 'Core Performance',
    price: 180,
    discount_percent: 0,
    compare_price: 200,
    stock_quantity: 10000,
    status: 'active' as 'active' | 'inactive',
    short_description: '',
    description: '',
    ingredients: '',
    caffeine_content: '160mg',
    pack_size: 'Pack of 12 (330ml)',
    image_url: DEFAULT_GALLERY.can
  });

  const [galleryUrls, setGalleryUrls] = useState<Record<GallerySlot, string>>({ ...DEFAULT_GALLERY });
  const [galleryFiles, setGalleryFiles] = useState<Partial<Record<GallerySlot, File | null>>>({});
  const [galleryPreviews, setGalleryPreviews] = useState<Record<GallerySlot, string>>({ ...DEFAULT_GALLERY });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const fetchProducts = () => {
    setLoading(true);
    api.getProducts()
      .then(res => setProducts(res))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
    const onRealtime = () => fetchProducts();
    window.addEventListener('pulzon:realtime-update', onRealtime);
    return () => window.removeEventListener('pulzon:realtime-update', onRealtime);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      sku: `PLZ-${Math.floor(100 + Math.random() * 900)}`,
      flavour: '',
      category: 'Core Performance',
      price: 180,
      discount_percent: 0,
      compare_price: 200,
      stock_quantity: 10000,
      status: 'active',
      short_description: 'Clean energy with zero crash.',
      description: 'An invigorating blend infused with clean natural caffeine and balanced electrolytes.',
      ingredients: 'Carbonated Mountain Spring Water, Natural Fruit Essences, Green Coffee Bean Caffeine, B-Complex.',
      caffeine_content: '160mg',
      pack_size: 'Pack of 12 (330ml)',
      image_url: DEFAULT_GALLERY.can
    });
    setGalleryFiles({});
    setGalleryUrls({ ...DEFAULT_GALLERY });
    setGalleryPreviews({ ...DEFAULT_GALLERY });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (prod: Product) => {
    setEditingProduct(prod);
    const initialGallery: Record<GallerySlot, string> = {
      can: prod.gallery?.can || prod.image_url,
      lifestyle: prod.gallery?.lifestyle || prod.image_url,
      fruit: prod.gallery?.fruit || prod.image_url,
      multipack: prod.gallery?.multipack || prod.image_url
    };
    setFormData({
      name: prod.name,
      sku: prod.sku,
      flavour: prod.flavour,
      category: prod.category,
      price: prod.price,
      discount_percent: prod.discount_percent,
      compare_price: prod.compare_price,
      stock_quantity: prod.stock_quantity,
      status: prod.status === 'draft' ? 'inactive' : prod.status,
      short_description: prod.short_description,
      description: prod.description,
      ingredients: prod.ingredients,
      caffeine_content: prod.caffeine_content,
      pack_size: prod.pack_size,
      image_url: initialGallery.can
    });
    setGalleryFiles({});
    setGalleryUrls(initialGallery);
    setGalleryPreviews(initialGallery);
    setIsModalOpen(true);
  };

  const handleToggleStatus = async (prod: Product) => {
    const newStatus = prod.status === 'active' ? 'inactive' : 'active';
    try {
      await api.updateProduct(prod.id, { status: newStatus });
      showToast(`Product ${prod.name} set to ${newStatus}`);
      fetchProducts();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSlotFileChange = (slot: GallerySlot, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const objectUrl = URL.createObjectURL(file);
      setGalleryFiles(prev => ({ ...prev, [slot]: file }));
      setGalleryPreviews(prev => ({ ...prev, [slot]: objectUrl }));
    }
  };

  const handleSlotUrlChange = (slot: GallerySlot, url: string) => {
    setGalleryFiles(prev => ({ ...prev, [slot]: null }));
    setGalleryUrls(prev => ({ ...prev, [slot]: url }));
    setGalleryPreviews(prev => ({ ...prev, [slot]: url }));
    if (slot === 'can') {
      setFormData(prev => ({ ...prev, image_url: url }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const form = new FormData();
      Object.entries(formData).forEach(([k, v]) => {
        if (k !== 'image_url') form.append(k, String(v));
      });
      form.append('image_url', galleryUrls.can || formData.image_url);
      form.append('gallery_can', galleryUrls.can || formData.image_url);
      form.append('gallery_lifestyle', galleryUrls.lifestyle || galleryUrls.can || formData.image_url);
      form.append('gallery_fruit', galleryUrls.fruit || galleryUrls.can || formData.image_url);
      form.append('gallery_multipack', galleryUrls.multipack || galleryUrls.can || formData.image_url);

      if (galleryFiles.can) {
        form.append('image', galleryFiles.can);
        form.append('image_can', galleryFiles.can);
      }
      if (galleryFiles.lifestyle) form.append('image_lifestyle', galleryFiles.lifestyle);
      if (galleryFiles.fruit) form.append('image_fruit', galleryFiles.fruit);
      if (galleryFiles.multipack) form.append('image_multipack', galleryFiles.multipack);

      if (editingProduct) {
        await api.updateProduct(editingProduct.id, form);
        showToast(`Product "${formData.name}" & 4-image studio suite synced!`);
      } else {
        await api.createProduct(form);
        showToast(`Product "${formData.name}" added with 4-image studio suite!`);
      }

      setIsModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      alert(`Error saving product: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  const filtered = products.filter(p => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase()) ||
      p.flavour.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' ? true : p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-extrabold text-slate-950">
            Product &amp; SKU Management
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Full CRUD operations. Add unlimited products dynamically synchronized with customer catalogue.
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-sm"
        >
          <Plus className="w-4 h-4 text-lime-400" />
          <span>Add New Product</span>
        </button>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by name, flavour, or SKU..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-slate-900"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <span className="text-xs font-bold text-slate-500">Filter Status:</span>
          {['All', 'active', 'inactive'].map(st => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all ${
                statusFilter === st
                  ? 'bg-slate-950 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Products Data Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-6">Product / SKU</th>
                <th className="py-3.5 px-6">Flavour &amp; Category</th>
                <th className="py-3.5 px-6">Price / Discount</th>
                <th className="py-3.5 px-6">Stock Available</th>
                <th className="py-3.5 px-6">Storefront Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Loading live products catalogue...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No products found matching filters.
                  </td>
                </tr>
              ) : (
                filtered.map(prod => (
                  <tr key={prod.id} className="hover:bg-slate-50/50 transition-colors">
                    {/* Thumbnail + Name + SKU + 4-Photo Mini Strip */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-[#FAFAFA] rounded-xl overflow-hidden flex items-center justify-center border border-slate-200 flex-shrink-0">
                          <img src={prod.gallery?.can || prod.image_url} alt={prod.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{prod.name}</div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="font-mono text-[11px] text-slate-400">{prod.sku}</span>
                            <button
                              type="button"
                              onClick={() => setInspectingProduct(prod)}
                              className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded-md transition-colors"
                              title="Inspect all 4 studio photographs"
                            >
                              <Eye className="w-3 h-3" />
                              4 Studio Photos
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Flavour & Category */}
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-800">{prod.flavour}</div>
                      <div className="text-[11px] text-slate-500">{prod.category}</div>
                    </td>

                    {/* Price */}
                    <td className="py-4 px-6">
                      <div className="font-mono font-bold text-slate-900 text-sm">
                        ₹{prod.price.toLocaleString()}
                      </div>
                      {prod.discount_percent > 0 && (
                        <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-rose-50 text-rose-600">
                          {prod.discount_percent}% OFF
                        </span>
                      )}
                    </td>

                    {/* Stock */}
                    <td className="py-4 px-6 font-mono">
                      <span className={`font-bold ${prod.stock_quantity < 5000 ? 'text-amber-600' : 'text-slate-800'}`}>
                        {prod.stock_quantity.toLocaleString()} Cans
                      </span>
                    </td>

                    {/* Status Toggle */}
                    <td className="py-4 px-6">
                      <button
                        onClick={() => handleToggleStatus(prod)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                          prod.status === 'active'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-500 border border-slate-200'
                        }`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${prod.status === 'active' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                        <span>{prod.status}</span>
                      </button>
                    </td>

                    {/* Action Buttons */}
                    <td className="py-4 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => setInspectingProduct(prod)}
                          title="Inspect 4 Studio Photos"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEditModal(prod)}
                          title="Edit Product & Images"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <a
                          href={`/product/${prod.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          title="View on Customer Storefront"
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-slate-800">
          <CheckCircle className="w-4 h-4 text-lime-400" />
          <span className="text-xs font-bold">{toast}</span>
        </div>
      )}

      {/* 4-PHOTO COMMERCIAL STUDIO SUITE INSPECTOR MODAL */}
      {inspectingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-4xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 my-8">
            <div className="flex justify-between items-start border-b border-slate-100 pb-4 mb-6">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                  Commercial Photography Suite · {inspectingProduct.sku}
                </div>
                <h3 className="font-display font-extrabold text-xl text-slate-950 mt-0.5">
                  {inspectingProduct.name} — {inspectingProduct.flavour}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Shared source-of-truth imagery synchronized across Admin BI &amp; Customer Storefront.
                </p>
              </div>
              <button
                onClick={() => setInspectingProduct(null)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {GALLERY_SLOTS.map(slot => {
                const src = inspectingProduct.gallery?.[slot.key] || inspectingProduct.image_url;
                return (
                  <div key={slot.key} className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden flex flex-col">
                    <div className="aspect-square bg-[#FAFAFA] overflow-hidden">
                      <img
                        src={src}
                        alt={`${inspectingProduct.flavour} - ${slot.badge}`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3 bg-white border-t border-slate-100">
                      <div className="text-xs font-extrabold text-slate-900">{slot.label}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{slot.helper}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  const target = inspectingProduct;
                  setInspectingProduct(null);
                  handleOpenEditModal(target);
                }}
                className="px-5 py-2 rounded-xl bg-slate-950 text-white text-xs font-bold hover:bg-slate-800 transition-colors"
              >
                Edit Images &amp; Details
              </button>
              <button
                type="button"
                onClick={() => setInspectingProduct(null)}
                className="px-5 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CREATE / EDIT PRODUCT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 my-8 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-6">
              <div>
                <h3 className="font-display font-extrabold text-xl text-slate-950">
                  {editingProduct ? 'Edit PULZON Product' : 'Add New PULZON Product / Flavour'}
                </h3>
                <p className="text-xs text-slate-500">
                  Instantly saved to PostgreSQL and displayed in Customer Catalogue.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Product Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. PULZON Midnight Surge"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">SKU</label>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={e => setFormData({ ...formData, sku: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Flavour Expression</label>
                  <input
                    type="text"
                    required
                    value={formData.flavour}
                    onChange={e => setFormData({ ...formData, flavour: e.target.value })}
                    placeholder="e.g. Midnight Blackberry"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                  >
                    <option value="Core Performance">Core Performance</option>
                    <option value="Botanical Wellness">Botanical Wellness</option>
                    <option value="Hydration Recovery">Hydration Recovery</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Discount %</label>
                  <input
                    type="number"
                    value={formData.discount_percent}
                    onChange={e => setFormData({ ...formData, discount_percent: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Initial Stock (Units)</label>
                  <input
                    type="number"
                    required
                    value={formData.stock_quantity}
                    onChange={e => setFormData({ ...formData, stock_quantity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              {/* 4-Illustration Product Studio Gallery Manager */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">
                      4-Illustration Product Photography Suite
                    </div>
                    <p className="text-[11px] text-slate-500">
                      Upload new photography or paste an image URL per category. Syncs immediately to Customer Storefront.
                    </p>
                  </div>
                  <ImageIcon className="w-4 h-4 text-slate-400" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {GALLERY_SLOTS.map(slot => (
                    <div key={slot.key} className="bg-white rounded-2xl border border-slate-200 p-3 flex gap-3 items-start">
                      <div className="w-20 h-20 rounded-xl bg-[#FAFAFA] border border-slate-200 overflow-hidden flex-shrink-0">
                        <img
                          src={galleryPreviews[slot.key]}
                          alt={slot.label}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="text-[11px] font-extrabold text-slate-900">{slot.label}</div>
                        <input
                          type="file"
                          accept="image/*"
                          aria-label={slot.label}
                          onChange={e => handleSlotFileChange(slot.key, e)}
                          className="block w-full text-[11px] text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-slate-900 file:text-white hover:file:bg-slate-800"
                        />
                        <input
                          type="text"
                          value={galleryUrls[slot.key]}
                          onChange={e => handleSlotUrlChange(slot.key, e.target.value)}
                          placeholder={`/images/products/.../${slot.key}.jpg`}
                          className="w-full px-2.5 py-1 rounded-lg border border-slate-200 text-[10px] font-mono text-slate-600 focus:outline-none focus:border-slate-900"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Description</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Ingredients Breakdown</label>
                <textarea
                  rows={2}
                  value={formData.ingredients}
                  onChange={e => setFormData({ ...formData, ingredients: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-900 text-white text-xs font-bold shadow-sm disabled:opacity-50"
                >
                  {saving ? 'Synchronizing...' : editingProduct ? 'Save Changes' : 'Create & Sync'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
