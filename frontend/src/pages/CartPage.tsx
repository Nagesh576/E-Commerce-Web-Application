import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, ShoppingBag, ArrowRight, Sparkles, Tag, X } from 'lucide-react';

export const CartPage: React.FC = () => {
  const {
    cartItems,
    removeFromCart,
    updateCartQuantity,
    couponCode,
    couponDiscount,
    applyCoupon,
    removeCoupon
  } = useCart();

  const [couponInput, setCouponInput] = useState<string>('');
  const [couponMsg, setCouponMsg] = useState<{ text: string; success: boolean } | null>(null);
  const navigate = useNavigate();

  const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shippingPrice = itemsPrice > 150 || itemsPrice === 0 ? 0 : 15;
  const discountPrice = itemsPrice * couponDiscount;
  const taxPrice = (itemsPrice - discountPrice) * 0.15;
  const totalPrice = itemsPrice - discountPrice + shippingPrice + taxPrice;

  const handleQtyChange = (productId: string, val: number, stock: number) => {
    const qty = Math.max(1, Math.min(stock, val));
    updateCartQuantity(productId, qty);
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponMsg(null);
    if (!couponInput.trim()) return;

    const success = applyCoupon(couponInput);
    if (success) {
      setCouponMsg({ text: `Coupon "${couponInput.toUpperCase()}" applied successfully!`, success: true });
      setCouponInput('');
    } else {
      setCouponMsg({ text: 'Invalid coupon code. Try SAVE10 or WELCOME20.', success: false });
    }
  };

  const handleCheckout = () => {
    navigate('/checkout');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100">Shopping Cart</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Review your selected items and checkout</p>
      </div>

      {cartItems.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl max-w-2xl mx-auto">
          <ShoppingBag size={48} className="mx-auto text-slate-300 dark:text-slate-700 mb-4" />
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Your Cart is Empty</h2>
          <p className="text-sm text-slate-500 max-w-xs mx-auto mt-1 mb-6">
            Looks like you haven't added any products to your shopping cart yet.
          </p>
          <Link to="/catalog" className="custom-btn-primary max-w-xs mx-auto">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <div key={item.productId} className="flex flex-col sm:flex-row items-center gap-4 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 p-4 rounded-2xl">
                <div className="w-20 h-20 bg-slate-100 dark:bg-slate-950 rounded-xl overflow-hidden flex-shrink-0">
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=300&auto=format&fit=crop&q=60'}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=300&auto=format&fit=crop&q=60';
                    }}
                  />
                </div>

                <div className="flex-1 text-center sm:text-left">
                  <Link to={`/products/${item.productId}`} className="font-semibold text-slate-800 dark:text-slate-100 hover:text-primary-600 transition-colors line-clamp-1">
                    {item.name}
                  </Link>
                  <p className="text-sm font-bold text-slate-900 dark:text-slate-50 mt-1">${item.price.toFixed(2)}</p>
                </div>

                <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950">
                  <button
                    onClick={() => handleQtyChange(item.productId, item.quantity - 1, item.stock)}
                    className="px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-3 text-sm font-bold text-slate-800 dark:text-slate-100">{item.quantity}</span>
                  <button
                    onClick={() => handleQtyChange(item.productId, item.quantity + 1, item.stock)}
                    className="px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() => removeFromCart(item.productId)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition-colors cursor-pointer"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 space-y-4">
              <h2 className="text-lg font-bold text-slate-805 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3">
                Order Summary
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Subtotal</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">${itemsPrice.toFixed(2)}</span>
                </div>

                {couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                    <span className="flex items-center gap-1">
                      <Sparkles size={14} /> Discount ({couponCode})
                    </span>
                    <span className="font-semibold">-${discountPrice.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Shipping</span>
                  <span className="font-semibold text-slate-850 dark:text-slate-100">
                    {shippingPrice === 0 ? (
                      <span className="text-emerald-600 dark:text-emerald-400">FREE</span>
                    ) : (
                      `$${shippingPrice.toFixed(2)}`
                    )}
                  </span>
                </div>

                <div className="flex justify-between text-slate-600 dark:text-slate-300">
                  <span>Estimated Tax (15%)</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-100">${taxPrice.toFixed(2)}</span>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 my-3 pt-3 flex justify-between text-base font-bold text-slate-800 dark:text-slate-100">
                  <span>Total</span>
                  <span className="text-lg">${totalPrice.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full custom-btn-primary mt-4"
              >
                Proceed to Checkout <ArrowRight size={16} />
              </button>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 space-y-4">
              <h3 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 text-sm">
                <Tag size={16} /> Apply Coupon Code
              </h3>

              {couponCode ? (
                <div className="flex justify-between items-center bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900 rounded-xl px-3 py-2 text-sm">
                  <span className="font-semibold">{couponCode} ({couponDiscount * 100}% OFF)</span>
                  <button onClick={removeCoupon} className="text-emerald-500 hover:text-emerald-700 cursor-pointer">
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. SAVE10"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:outline-none"
                  />
                  <button type="submit" className="custom-btn-secondary px-4 py-1.5 text-xs font-semibold cursor-pointer">
                    Apply
                  </button>
                </form>
              )}

              {couponMsg && (
                <p className={`text-xs font-medium ${couponMsg.success ? 'text-emerald-600' : 'text-red-500'}`}>
                  {couponMsg.text}
                </p>
              )}

              <div className="text-[11px] text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-2 text-left space-y-0.5">
                <p>💡 Available codes:</p>
                <p>• <span className="font-semibold">SAVE10</span> - 10% off items subtotal</p>
                <p>• <span className="font-semibold">WELCOME20</span> - 20% off items subtotal</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
