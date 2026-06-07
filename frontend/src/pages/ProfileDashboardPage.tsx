import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { User, ShoppingBag, Heart, ShieldAlert, CheckCircle2, ChevronRight, Clock, MapPin, Truck, Sparkles } from 'lucide-react';
import { API_URL } from '../config';

export const ProfileDashboardPage: React.FC = () => {
  const { user, updateProfile, error, clearError } = useAuth();
  const { wishlistItems, removeFromWishlist, addToCart } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab = searchParams.get('tab') || 'profile';

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [localErr, setLocalErr] = useState<string | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
  }, [user]);

  useEffect(() => {
    if (!user || activeTab !== 'orders') return;
    setOrdersLoading(true);

    fetch(`${API_URL}/orders/myorders`, {
      headers: {
        'Authorization': `Bearer ${user.token}`
      }
    })
      .then((res) => res.json())
      .then((data) => {
        setOrders(data);
        setOrdersLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching orders:', err);
        setOrdersLoading(false);
      });
  }, [user, activeTab]);

  const handleTabChange = (tab: string) => {
    setSearchParams({ tab });
    setSelectedOrder(null);
    clearError();
    setLocalErr(null);
    setProfileSuccess(false);
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalErr(null);
    setProfileSuccess(false);

    if (password && password !== confirmPassword) {
      setLocalErr('Passwords do not match');
      return;
    }

    setProfileLoading(true);
    const success = await updateProfile(name, email, password || undefined);
    setProfileLoading(false);

    if (success) {
      setProfileSuccess(true);
      setPassword('');
      setConfirmPassword('');
    }
  };

  const handleViewOrder = async (orderId: string) => {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      const data = await res.json();
      setSelectedOrder(data);
    } catch (err) {
      console.error(err);
    }
  };

  const getStatusStep = (status: string) => {
    switch (status) {
      case 'PENDING': return 1;
      case 'PROCESSING': return 2;
      case 'SHIPPED': return 3;
      case 'DELIVERED': return 4;
      default: return 1;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <aside className="w-full md:w-64 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col gap-1">
          <button
            onClick={() => handleTabChange('profile')}
            className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-primary-600 text-white shadow-md shadow-primary-500/10'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <User size={16} /> My Profile
          </button>
          <button
            onClick={() => handleTabChange('orders')}
            className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-primary-600 text-white shadow-md shadow-primary-500/10'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <ShoppingBag size={16} /> Order History
          </button>
          <button
            onClick={() => handleTabChange('wishlist')}
            className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
              activeTab === 'wishlist'
                ? 'bg-primary-600 text-white shadow-md shadow-primary-500/10'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Heart size={16} /> Wishlist ({wishlistItems.length})
          </button>
        </aside>

        <main className="flex-1 w-full bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-sm">
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Account Details</h2>
                <p className="text-xs text-slate-400">Update your profile info and security password</p>
              </div>

              <form onSubmit={handleProfileSubmit} className="space-y-4 max-w-lg">
                {profileSuccess && (
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900 rounded-xl text-xs font-medium flex items-center gap-2">
                    <CheckCircle2 size={16} /> Profile updated successfully!
                  </div>
                )}
                {(error || localErr) && (
                  <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900 rounded-xl text-xs font-medium flex items-center gap-2">
                    <ShieldAlert size={16} /> {localErr || error}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase">Full Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="custom-input"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-400 uppercase">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="custom-input"
                  />
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-4">
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-350">Change Password (Optional)</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">New Password</label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="custom-input"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-400 uppercase">Confirm Password</label>
                      <input
                        type="password"
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="custom-input"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={profileLoading}
                  className="custom-btn-primary min-w-[150px] cursor-pointer"
                >
                  {profileLoading ? 'Updating...' : 'Save Changes'}
                </button>
              </form>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6">
              {!selectedOrder ? (
                <>
                  <div>
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Order History</h2>
                    <p className="text-xs text-slate-400">View and track all your purchases</p>
                  </div>

                  {ordersLoading ? (
                    <div className="py-8 flex justify-center">
                      <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : orders.length === 0 ? (
                    <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-sm">
                      You haven't placed any orders yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {orders.map((order) => (
                        <div
                          key={order.id}
                          onClick={() => handleViewOrder(order.id)}
                          className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-slate-50 dark:bg-slate-955 hover:bg-slate-100 dark:hover:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl cursor-pointer transition-colors"
                        >
                          <div className="space-y-1 text-left">
                            <p className="text-xs font-semibold text-primary-600 dark:text-primary-400">Order ID: {order.id.slice(0, 8)}...</p>
                            <p className="text-xs text-slate-400">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
                            <div className="flex gap-2.5 pt-1.5 flex-wrap">
                              {order.orderItems.slice(0, 3).map((item: any, i: number) => (
                                <img
                                  key={i}
                                  src={item.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=300&auto=format&fit=crop&q=60'}
                                  alt={item.name}
                                  className="w-7 h-7 object-cover rounded-lg border border-slate-200 dark:border-slate-800"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=300&auto=format&fit=crop&q=60';
                                  }}
                                />
                              ))}
                              {order.orderItems.length > 3 && (
                                <span className="text-xs text-slate-400 self-center">+{order.orderItems.length - 3} more</span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-4 mt-3 sm:mt-0 self-end sm:self-auto">
                            <div className="text-right">
                              <p className="text-sm font-bold text-slate-800 dark:text-slate-100">${order.totalPrice.toFixed(2)}</p>
                              <span className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full mt-1 ${
                                order.status === 'DELIVERED'
                                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-400'
                                  : order.status === 'CANCELLED'
                                  ? 'bg-red-100 text-red-800 dark:bg-red-950/40 dark:text-red-400'
                                  : 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400'
                              }`}>
                                {order.status}
                              </span>
                            </div>
                            <ChevronRight size={16} className="text-slate-400" />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <div className="space-y-8">
                  <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => setSelectedOrder(null)}
                      className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                    >
                      &larr; Back to Order History
                    </button>
                    <span className="text-xs text-slate-400 font-mono">ID: {selectedOrder.id}</span>
                  </div>

                  <div className="space-y-4">
                    <h3 className="font-bold text-sm text-slate-700 dark:text-slate-350">Order Status: <span className="text-primary-600 dark:text-primary-400 uppercase font-semibold">{selectedOrder.status}</span></h3>
                    <div className="relative flex justify-between items-center max-w-xl mx-auto pt-6 pb-2">
                      <div className="absolute top-[38px] left-[5%] right-[5%] h-1 bg-slate-200 dark:bg-slate-800 -z-10 rounded-full"></div>
                      <div
                        className="absolute top-[38px] left-[5%] h-1 bg-primary-600 transition-all duration-500 -z-10 rounded-full"
                        style={{ width: `${(getStatusStep(selectedOrder.status) - 1) * 30}%` }}
                      ></div>

                      {[
                        { label: 'Placed', icon: Clock, step: 1 },
                        { label: 'Processing', icon: Sparkles, step: 2 },
                        { label: 'Shipped', icon: Truck, step: 3 },
                        { label: 'Delivered', icon: CheckCircle2, step: 4 }
                      ].map((s) => {
                        const Icon = s.icon;
                        const isActive = getStatusStep(selectedOrder.status) >= s.step;
                        return (
                          <div key={s.step} className="flex flex-col items-center gap-2">
                            <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
                              isActive
                                ? 'bg-primary-600 border-primary-600 text-white'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-400'
                            }`}>
                              <Icon size={14} />
                            </div>
                            <span className={`text-[10px] font-semibold ${isActive ? 'text-slate-800 dark:text-slate-100' : 'text-slate-400'}`}>
                              {s.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start mt-6">
                    <div className="space-y-4">
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Order Items</h3>
                      <div className="space-y-2 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-4 bg-slate-50/50 dark:bg-slate-950/20">
                        {selectedOrder.orderItems.map((item: any) => (
                          <div key={item.id} className="flex items-center justify-between text-xs py-1">
                            <div className="flex items-center gap-2">
                              <img
                                src={item.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=300&auto=format&fit=crop&q=60'}
                                alt={item.name}
                                className="w-8 h-8 object-cover rounded-lg border dark:border-slate-850"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=300&auto=format&fit=crop&q=60';
                                }}
                              />
                              <span className="font-semibold text-slate-700 dark:text-slate-200 line-clamp-1">{item.name}</span>
                            </div>
                            <span className="font-medium text-slate-400">Qty {item.quantity} × ${item.price.toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Billing Details</h3>
                      <div className="space-y-3 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 text-xs text-left bg-slate-50/50 dark:bg-slate-955/20">
                        <div className="flex gap-2 items-start text-slate-500">
                          <MapPin size={16} className="text-slate-400 mt-0.5 flex-shrink-0" />
                          <div>
                            <p className="font-semibold text-slate-700 dark:text-slate-200">Shipping Address</p>
                            {(() => {
                              try {
                                const addr = JSON.parse(selectedOrder.shippingAddress);
                                return <p className="mt-0.5">{addr.address}, {addr.city}, {addr.postalCode}, {addr.country}</p>;
                              } catch (e) {
                                return <p className="mt-0.5">{selectedOrder.shippingAddress}</p>;
                              }
                            })()}
                          </div>
                        </div>

                        <div className="border-t border-slate-100 dark:border-slate-800 my-2 pt-2 space-y-1.5">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Payment Method:</span>
                            <span className="font-semibold">{selectedOrder.paymentMethod}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Subtotal:</span>
                            <span className="font-semibold">${selectedOrder.itemsPrice?.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-slate-800 dark:text-slate-100 font-bold border-t dark:border-slate-800 pt-1.5">
                            <span>Total Price:</span>
                            <span>${selectedOrder.totalPrice?.toFixed(2)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'wishlist' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">My Wishlist</h2>
                <p className="text-xs text-slate-400 font-medium">Quick access to items you saved for later</p>
              </div>

              {wishlistItems.length === 0 ? (
                <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-sm">
                  Your wishlist is empty. Add products in the catalog to view them here.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {wishlistItems.map((item) => (
                    <div key={item.id} className="bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col items-stretch">
                      <div className="aspect-square bg-slate-200 dark:bg-slate-900 rounded-xl overflow-hidden mb-3">
                        <img
                          src={item.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=300&auto=format&fit=crop&q=60'}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=300&auto=format&fit=crop&q=60';
                          }}
                        />
                      </div>
                      <h4 className="font-semibold text-sm text-slate-805 dark:text-slate-100 line-clamp-2 h-10 mb-1 leading-snug">
                        {item.name}
                      </h4>
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-50 mb-3">${item.price.toFixed(2)}</p>

                      <div className="flex gap-2">
                        <button
                          onClick={() => addToCart({
                            productId: item.id,
                            name: item.name,
                            price: item.price,
                            quantity: 1,
                            image: item.image,
                            stock: item.stock
                          }, 1)}
                          disabled={item.stock <= 0}
                          className="flex-1 px-3 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg text-xs font-semibold disabled:opacity-40 cursor-pointer"
                        >
                          Add to Cart
                        </button>
                        <button
                          onClick={() => removeFromWishlist(item.id)}
                          className="px-3 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-550 rounded-lg text-xs font-semibold cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
