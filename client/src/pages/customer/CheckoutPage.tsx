import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Truck, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

export const CheckoutPage: React.FC = () => {
  const { cart, cartSubtotal, buyNowItem, setBuyNowItem, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // If Buy Now was triggered, prioritize it; otherwise use cart
  const isDirectBuy = Boolean(buyNowItem);

  const checkoutItems = isDirectBuy
    ? [
        {
          product_id: buyNowItem!.product.id,
          product_name: buyNowItem!.product.name,
          product_sku: buyNowItem!.product.sku,
          flavour: buyNowItem!.product.flavour,
          unit_price: buyNowItem!.unitPrice,
          quantity: buyNowItem!.quantity,
          total_price: buyNowItem!.unitPrice * buyNowItem!.quantity,
          image_url: buyNowItem!.product.image_url,
          pack_size: buyNowItem!.packSize,
          stock_quantity: buyNowItem!.product.stock_quantity
        }
      ]
    : cart.map(item => ({
        product_id: item.product.id,
        product_name: item.product.name,
        product_sku: item.product.sku,
        flavour: item.product.flavour,
        unit_price: item.unitPrice,
        quantity: item.quantity,
        total_price: item.unitPrice * item.quantity,
        image_url: item.product.image_url,
        pack_size: item.packSize,
        stock_quantity: item.product.stock_quantity
      }));

  // Form State
  const [formData, setFormData] = useState({
    name: user.name || 'Aryan Patel',
    email: user.email || 'aryan.patel@pulzonfan.com',
    phone: user.phone || '+91 99220 88771',
    address: '402 Sunrise Heights, Koregaon Park Commercial Avenue',
    city: 'Pune',
    state: 'Maharashtra',
    postalCode: '411001',
    paymentMethod: 'Verified Test Gateway (Sandbox Mode)'
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Totals
  const subtotal = checkoutItems.reduce((acc, i) => acc + i.total_price, 0);
  const deliveryFee = subtotal >= 1500 || subtotal === 0 ? 0 : 99;
  const discountAmount = subtotal > 3000 ? subtotal * 0.05 : 0;
  const taxAmount = (subtotal - discountAmount) * 0.05;
  const totalAmount = subtotal - discountAmount + deliveryFee + taxAmount;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (checkoutItems.length === 0) {
      setErrorMsg('No items in checkout. Please select a drink first.');
      return;
    }

    // Stock verification
    for (const item of checkoutItems) {
      if (item.stock_quantity < item.quantity) {
        setErrorMsg(`Insufficient stock for ${item.product_name}. Available: ${item.stock_quantity}`);
        return;
      }
    }

    setLoading(true);

    try {
      const orderPayload = {
        customer_name: formData.name,
        customer_email: formData.email,
        phone: formData.phone,
        shipping_address: formData.address,
        city: formData.city,
        state: formData.state,
        postal_code: formData.postalCode,
        payment_method: formData.paymentMethod,
        items: checkoutItems.map(i => ({
          product_id: i.product_id,
          quantity: i.quantity
        }))
      };

      const order = await api.createOrder(orderPayload);

      // Clean up cart or direct buy state
      if (isDirectBuy) {
        setBuyNowItem(null);
      } else {
        clearCart();
      }

      // Navigate to order confirmation
      navigate(`/order-confirmation/${order.order_number}`, { state: { order } });
    } catch (err: any) {
      setErrorMsg(err.message || 'Checkout error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (checkoutItems.length === 0) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] py-20 flex items-center justify-center">
        <div className="bg-white p-12 rounded-3xl border border-slate-100 text-center max-w-md shadow-sm">
          <p className="text-4xl mb-3">🛒</p>
          <h2 className="text-xl font-display font-bold text-slate-900">Your Checkout is Empty</h2>
          <p className="text-xs text-slate-500 mt-1 mb-6">Select a PULZON flavour to proceed to checkout.</p>
          <Link
            to="/catalog"
            className="px-6 py-3 rounded-full bg-slate-950 text-white text-xs font-bold uppercase tracking-wider hover:bg-slate-800 transition-all"
          >
            Explore Catalogue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAFAFA] min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Navigation Back */}
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Shopping</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT: Checkout Details Form */}
          <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-lime-100 text-lime-800">
                  {isDirectBuy ? '⚡ Instant Buy Now Mode' : 'Standard Basket Checkout'}
                </span>
              </div>
              <h1 className="text-2xl font-display font-black text-slate-950">
                Shipping & Delivery Address
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Temperature-controlled dispatch with verified tracking.
              </p>
            </div>

            {errorMsg && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleOrderSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Contact Email</label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Postal PIN Code</label>
                  <input
                    type="text"
                    name="postalCode"
                    required
                    value={formData.postalCode}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Delivery Street Address</label>
                <input
                  type="text"
                  name="address"
                  required
                  value={formData.address}
                  onChange={handleInputChange}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">State / Region</label>
                  <input
                    type="text"
                    name="state"
                    required
                    value={formData.state}
                    onChange={handleInputChange}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-slate-900"
                  />
                </div>
              </div>

              {/* Payment Selection (College Demonstration Mode) */}
              <div className="pt-4 border-t border-slate-100">
                <label className="block text-xs font-bold text-slate-900 uppercase tracking-wider mb-2">
                  Payment Method (Demonstration Mode)
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-900 bg-slate-50 cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="Verified Test Gateway (Sandbox Mode)"
                      checked={formData.paymentMethod.includes('Verified Test')}
                      onChange={handleInputChange}
                      className="text-slate-900"
                    />
                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-900">Verified Test Gateway (Instant Simulation)</p>
                      <p className="text-[10px] text-slate-500">
                        Zero real money billed. Generates actual database order and safe stock deduction.
                      </p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 cursor-pointer">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="Cash On Delivery (COD)"
                      checked={formData.paymentMethod === 'Cash On Delivery (COD)'}
                      onChange={handleInputChange}
                      className="text-slate-900"
                    />
                    <div className="flex-1">
                      <p className="text-xs font-bold text-slate-900">Cash on Delivery (COD)</p>
                      <p className="text-[10px] text-slate-500">
                        Pay upon cold-chain courier delivery to your address.
                      </p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-2xl bg-slate-950 hover:bg-slate-900 text-white font-display font-extrabold text-sm tracking-wider uppercase transition-all shadow-xl shadow-slate-950/15 flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  ) : (
                    <span>Confirm Order • ₹{totalAmount.toLocaleString()}</span>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT: Order Summary */}
          <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
            <h2 className="text-lg font-display font-bold text-slate-950 border-b border-slate-100 pb-3">
              Order Summary ({checkoutItems.length} items)
            </h2>

            {/* Items List */}
            <div className="space-y-4 max-h-80 overflow-y-auto divide-y divide-slate-100">
              {checkoutItems.map((item, idx) => (
                <div key={idx} className="pt-3 first:pt-0 flex gap-4">
                  <div className="w-16 h-16 bg-[#FAFAFA] rounded-xl overflow-hidden flex items-center justify-center border border-slate-100 flex-shrink-0">
                    <img src={item.image_url} alt={item.product_name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-bold text-xs text-slate-900">{item.product_name}</h4>
                    <p className="text-[11px] text-slate-500">{item.pack_size}</p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-xs font-semibold text-slate-600">Qty: {item.quantity}</span>
                      <span className="text-xs font-bold text-slate-950">
                        ₹{item.total_price.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Calculations Breakdown */}
            <div className="border-t border-slate-100 pt-4 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-slate-900">₹{subtotal.toLocaleString()}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Promotional Discount (5%)</span>
                  <span>-₹{discountAmount.toFixed(0)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Cold-Chain Express Delivery</span>
                <span className="font-semibold text-emerald-600">
                  {deliveryFee === 0 ? 'FREE' : `₹${deliveryFee}`}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>GST Tax (5%)</span>
                <span className="font-semibold text-slate-900">₹{taxAmount.toFixed(0)}</span>
              </div>
              <div className="border-t border-slate-200 pt-3 flex justify-between items-baseline">
                <span className="text-sm font-bold text-slate-900">Final Order Total</span>
                <span className="text-2xl font-display font-black text-slate-950">
                  ₹{totalAmount.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs text-slate-500 space-y-2">
              <div className="flex items-center gap-2 text-slate-800 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Enterprise Inventory Guarantee</span>
              </div>
              <p className="text-[11px]">
                Upon confirmation, inventory will be safely deducted in PostgreSQL with atomic rollback support to prevent overselling.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
