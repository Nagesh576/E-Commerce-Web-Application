import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ArrowLeft, CheckCircle2, ShieldCheck, CreditCard } from 'lucide-react';
import { API_URL } from '../config';

export const CheckoutPage: React.FC = () => {
  const { user } = useAuth();
  const {
    cartItems,
    shippingAddress,
    saveShippingAddress,
    paymentMethod,
    savePaymentMethod,
    couponDiscount,
    couponCode,
    clearCart
  } = useCart();



  const [address, setAddress] = useState(shippingAddress.address || '');
  const [city, setCity] = useState(shippingAddress.city || '');
  const [postalCode, setPostalCode] = useState(shippingAddress.postalCode || '');
  const [country, setCountry] = useState(shippingAddress.country || '');

  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [orderSuccess, setOrderSuccess] = useState<any>(null);

  const itemsPrice = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const shippingPrice = itemsPrice > 150 ? 0 : 15;
  const discountPrice = itemsPrice * couponDiscount;
  const taxPrice = (itemsPrice - discountPrice) * 0.15;
  const totalPrice = itemsPrice - discountPrice + shippingPrice + taxPrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('You must be signed in to checkout');
      return;
    }

    if (!address || !city || !postalCode || !country) {
      setError('Please fill out all shipping fields');
      return;
    }

    saveShippingAddress({ address, city, postalCode, country });

    setLoading(true);
    setError(null);

    try {
      const orderBody = {
        orderItems: cartItems.map(item => ({
          productId: item.productId,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          image: item.image
        })),
        shippingAddress: { address, city, postalCode, country },
        paymentMethod,
        itemsPrice,
        taxPrice,
        shippingPrice,
        totalPrice
      };

      const orderRes = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(orderBody)
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        throw new Error(orderData.message || 'Failed to submit order');
      }

      const payRes = await fetch(`${API_URL}/orders/${orderData.id}/pay`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({
          transactionId: `CHG-${Date.now()}`,
          status: 'SUCCESS',
          amount: totalPrice
        })
      });

      if (!payRes.ok) {
        const payData = await payRes.json();
        throw new Error(payData.message || 'Failed to complete payment');
      }

      const finalOrder = await payRes.json();
      setOrderSuccess(finalOrder);
      clearCart();
    } catch (err: any) {
      setError(err.message || 'An error occurred during checkout.');
    } finally {
      setLoading(false);
    }
  };

  if (orderSuccess) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10 animate-bounce">
          <CheckCircle2 size={36} />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">Order Placed Successfully!</h2>
          <p className="text-slate-500 text-sm">
            Thank you for your purchase. Your payment was approved, and your order is being processed.
          </p>
        </div>
        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-4 text-xs space-y-1.5 text-left">
          <p className="text-slate-500">Order Reference:</p>
          <p className="font-mono font-bold text-slate-800 dark:text-slate-100 truncate">{orderSuccess.id}</p>
          <div className="border-t border-slate-100 dark:border-slate-800 mt-2 pt-2 text-slate-500">
            <p>Estimated Delivery: <span className="font-semibold text-slate-850 dark:text-slate-100">3-5 Business Days</span></p>
            <p>Status: <span className="font-semibold text-primary-650 dark:text-primary-400 uppercase">{orderSuccess.status}</span></p>
          </div>
        </div>
        <div className="flex flex-col gap-3">
          <Link to="/profile?tab=orders" className="custom-btn-primary w-full">
            Track My Orders
          </Link>
          <Link to="/catalog" className="text-sm font-medium text-slate-500 hover:text-slate-705 transition-colors">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 text-left">
      <div className="flex items-center gap-2">
        <Link to="/cart" className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-300">
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100">Secure Checkout</h1>
          <p className="text-xs text-slate-400">Complete your shipping details and billing options</p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-955/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900 rounded-xl text-sm font-medium">
          {error}
        </div>
      )}

      {cartItems.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-500 mb-4">No items in your cart to checkout.</p>
          <Link to="/catalog" className="custom-btn-primary max-w-xs mx-auto">
            Go to Catalog
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 space-y-4">
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3">
                Shipping Address
              </h2>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase">Street Address</label>
                  <input
                    type="text"
                    required
                    placeholder="123 Main Street, Apt 4B"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="custom-input"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase">City</label>
                    <input
                      type="text"
                      required
                      placeholder="New York"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="custom-input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase">Postal Code</label>
                    <input
                      type="text"
                      required
                      placeholder="10001"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      className="custom-input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase">Country</label>
                    <input
                      type="text"
                      required
                      placeholder="United States"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="custom-input"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 space-y-6">
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3">
                Payment Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className={`flex items-center gap-3 p-4 border rounded-2xl cursor-pointer transition-all ${
                  paymentMethod === 'Stripe'
                    ? 'border-primary-600 bg-primary-50/20 dark:bg-primary-950/20 font-semibold'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'Stripe'}
                    onChange={() => savePaymentMethod('Stripe')}
                    className="text-primary-600 focus:ring-primary-500"
                  />
                  <span>Credit Card (Stripe)</span>
                </label>

                <label className={`flex items-center gap-3 p-4 border rounded-2xl cursor-pointer transition-all ${
                  paymentMethod === 'Cash'
                    ? 'border-primary-600 bg-primary-50/20 dark:bg-primary-950/20 font-semibold'
                    : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}>
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === 'Cash'}
                    onChange={() => savePaymentMethod('Cash')}
                    className="text-primary-600 focus:ring-primary-500"
                  />
                  <span>Cash on Delivery</span>
                </label>
              </div>

              {paymentMethod === 'Stripe' && (
                <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-4 sm:p-6 space-y-4">
                  <div className="flex items-center gap-2 mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                    <CreditCard size={18} /> Card Details (Simulated)
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-400 uppercase">Card Number</label>
                    <input
                      type="text"
                      required
                      placeholder="4242 •••• •••• 4242"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="custom-input bg-white dark:bg-slate-900"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">Expiration</label>
                      <input
                        type="text"
                        required
                        placeholder="MM/YY"
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        className="custom-input bg-white dark:bg-slate-900"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">CVC</label>
                      <input
                        type="text"
                        required
                        placeholder="123"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        className="custom-input bg-white dark:bg-slate-900"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-3xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3">
              Order Review
            </h2>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div key={item.productId} className="flex gap-3 text-xs items-center text-left">
                  <div className="w-10 h-10 bg-slate-100 dark:bg-slate-950 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={item.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=300&auto=format&fit=crop&q=60'}
                      alt={item.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=300&auto=format&fit=crop&q=60';
                      }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 dark:text-slate-100 truncate">{item.name}</p>
                    <p className="text-slate-400">Qty {item.quantity}</p>
                  </div>
                  <span className="font-bold text-slate-800 dark:text-slate-50">${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 my-3 pt-3 text-xs space-y-2.5">
              <div className="flex justify-between text-slate-500">
                <span>Items Subtotal</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">${itemsPrice.toFixed(2)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-medium">
                  <span>Discount ({couponCode})</span>
                  <span>-${discountPrice.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-500">
                <span>Shipping</span>
                <span>{shippingPrice === 0 ? 'FREE' : `$${shippingPrice.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Estimated Tax (15%)</span>
                <span className="font-semibold text-slate-700 dark:text-slate-200">${taxPrice.toFixed(2)}</span>
              </div>
              <div className="border-t border-slate-100 dark:border-slate-850 pt-2.5 flex justify-between text-sm font-bold text-slate-800 dark:text-slate-100">
                <span>Total Due</span>
                <span>${totalPrice.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full custom-btn-primary mt-4 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Processing...</span>
                </>
              ) : (
                `Place Order & Pay $${totalPrice.toFixed(2)}`
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
              <ShieldCheck size={14} className="text-emerald-500" /> Secure SSL Encrypted Checkout
            </div>
          </div>
        </form>
      )}
    </div>
  );
};
