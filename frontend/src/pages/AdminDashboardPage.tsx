import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSearchParams } from 'react-router-dom';
import { TrendingUp, ShoppingBag, FolderTree, Package, AlertTriangle, Plus, Trash2, Edit3 } from 'lucide-react';
import { API_URL } from '../config';

export const AdminDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'analytics';

  const [analytics, setAnalytics] = useState<any>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);

  const [products, setProducts] = useState<any[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [productFormOpen, setProductFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  const [pName, setPName] = useState('');
  const [pDescription, setPDescription] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pStock, setPStock] = useState('');
  const [pImage, setPImage] = useState('');
  const [pCategoryId, setPCategoryId] = useState('');

  const [catName, setCatName] = useState('');
  const [catDescription, setCatDescription] = useState('');

  const [orders, setOrders] = useState<any[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  const fetchCategories = () => {
    fetch(`${API_URL}/categories`)
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    if (!user) return;

    if (activeTab === 'analytics') {
      setAnalyticsLoading(true);
      fetch(`${API_URL}/orders/analytics`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      })
        .then((res) => res.json())
        .then((data) => {
          setAnalytics(data);
          setAnalyticsLoading(false);
        })
        .catch((err) => console.error(err));
    }

    if (activeTab === 'products') {
      setProductsLoading(true);
      fetch(`${API_URL}/products?pageSize=50`)
        .then((res) => res.json())
        .then((data) => {
          setProducts(data.products || []);
          setProductsLoading(false);
        })
        .catch((err) => console.error(err));
    }

    if (activeTab === 'orders') {
      setOrdersLoading(true);
      fetch(`${API_URL}/orders`, {
        headers: { 'Authorization': `Bearer ${user.token}` }
      })
        .then((res) => res.json())
        .then((data) => {
          setOrders(data);
          setOrdersLoading(false);
        })
        .catch((err) => console.error(err));
    }
  }, [user, activeTab]);

  const handleTabChange = (tab: string) => {
    setSearchParams({ tab });
    setProductFormOpen(false);
    setEditingProduct(null);
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const body = {
      name: pName,
      description: pDescription,
      price: parseFloat(pPrice),
      stock: parseInt(pStock),
      image: pImage || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500',
      categoryId: pCategoryId
    };

    try {
      let url = `${API_URL}/products`;
      let method = 'POST';

      if (editingProduct) {
        url = `${API_URL}/products/${editingProduct.id}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify(body)
      });

      if (res.ok) {
        const data = await res.json();
        if (editingProduct) {
          setProducts(products.map(p => p.id === editingProduct.id ? data : p));
        } else {
          setProducts([data, ...products]);
        }
        setPName('');
        setPDescription('');
        setPPrice('');
        setPStock('');
        pImage && setPImage('');
        setPCategoryId('');
        setProductFormOpen(false);
        setEditingProduct(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditProductClick = (product: any) => {
    setEditingProduct(product);
    setPName(product.name);
    setPDescription(product.description);
    setPPrice(product.price.toString());
    setPStock(product.stock.toString());
    setPImage(product.image);
    setPCategoryId(product.categoryId);
    setProductFormOpen(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!user || !window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`${API_URL}/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (res.ok) {
        setProducts(products.filter(p => p.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCategorySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !catName) return;

    try {
      const res = await fetch(`${API_URL}/categories`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ name: catName, description: catDescription })
      });
      if (res.ok) {
        setCatName('');
        setCatDescription('');
        fetchCategories();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!user || !window.confirm('Delete this category? All its products will be deleted as well.')) return;
    try {
      const res = await fetch(`${API_URL}/categories/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${user.token}` }
      });
      if (res.ok) {
        fetchCategories();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOrderStatusChange = async (orderId: string, status: string) => {
    if (!user) return;
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        const updated = await res.json();
        setOrders(orders.map(o => o.id === orderId ? { ...o, status: updated.status, isDelivered: updated.isDelivered, deliveredAt: updated.deliveredAt } : o));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
      <div className="flex flex-col md:flex-row gap-8 items-start">
        <aside className="w-full md:w-64 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl p-4 flex flex-col gap-1">
          <div className="px-4 py-2 border-b dark:border-slate-800 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Admin Control</span>
          </div>
          <button
            onClick={() => handleTabChange('analytics')}
            className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
              activeTab === 'analytics'
                ? 'bg-primary-600 text-white shadow-md shadow-primary-500/10'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <TrendingUp size={16} /> Dashboard & Sales
          </button>
          <button
            onClick={() => handleTabChange('products')}
            className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
              activeTab === 'products'
                ? 'bg-primary-600 text-white shadow-md shadow-primary-500/10'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Package size={16} /> Manage Products
          </button>
          <button
            onClick={() => handleTabChange('categories')}
            className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
              activeTab === 'categories'
                ? 'bg-primary-600 text-white shadow-md shadow-primary-500/10'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <FolderTree size={16} /> Categories CRUD
          </button>
          <button
            onClick={() => handleTabChange('orders')}
            className={`flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-primary-600 text-white shadow-md shadow-primary-500/10'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <ShoppingBag size={16} /> Manage Orders
          </button>
        </aside>

        <main className="flex-1 w-full bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-sm">
          {activeTab === 'analytics' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Analytics Overview</h2>
                <p className="text-xs text-slate-400">Monthly revenues, store products summary and out of stock warnings</p>
              </div>

              {analyticsLoading ? (
                <div className="py-8 flex justify-center">
                  <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-slate-50 dark:bg-slate-950 p-4 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl">
                      <p className="text-xs font-semibold text-slate-400">Total Sales Revenue</p>
                      <h4 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-50 mt-1">${analytics.metrics?.totalRevenue.toFixed(2)}</h4>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-955 p-4 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl">
                      <p className="text-xs font-semibold text-slate-400">Total Orders Placed</p>
                      <h4 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-50 mt-1">{analytics.metrics?.totalOrders}</h4>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950 p-4 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl">
                      <p className="text-xs font-semibold text-slate-400">Products Catalog</p>
                      <h4 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-50 mt-1">{analytics.metrics?.totalProducts}</h4>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950 p-4 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl">
                      <p className="text-xs font-semibold text-slate-400">Registered Customers</p>
                      <h4 className="text-xl sm:text-2xl font-bold text-slate-800 dark:text-slate-55 mt-1">{analytics.metrics?.totalUsers}</h4>
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-800/80 p-5 rounded-2xl space-y-4">
                    <h3 className="text-sm font-bold text-slate-700 dark:text-slate-300">7-Day Sales Trend</h3>
                    <div className="space-y-3">
                      {analytics.salesTrend.map((t: any, idx: number) => (
                        <div key={idx} className="space-y-1 text-xs">
                          <div className="flex justify-between font-medium text-slate-500">
                            <span>{t.date}</span>
                            <span className="font-bold text-slate-800 dark:text-slate-100">${t.revenue.toFixed(2)}</span>
                          </div>
                          <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div
                              className="bg-primary-600 h-full rounded-full"
                              style={{ width: `${Math.min(100, t.revenue > 0 ? (t.revenue / 500) * 100 : 0)}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 text-xs">
                    <h3 className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 text-sm">
                      <AlertTriangle size={16} className="text-amber-500" /> Low Stock Alerts (Stock &lt; 5)
                    </h3>
                    {analytics.lowStockAlerts.length === 0 ? (
                      <p className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 border border-emerald-100 dark:border-emerald-900 rounded-xl">
                        All products are sufficiently stocked.
                      </p>
                    ) : (
                      <div className="border border-slate-200 dark:border-slate-800/80 rounded-2xl overflow-hidden bg-slate-50/50 dark:bg-slate-955/20">
                        {analytics.lowStockAlerts.map((p: any) => (
                          <div key={p.id} className="flex justify-between items-center px-4 py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
                            <span className="font-semibold text-slate-700 dark:text-slate-200">{p.name}</span>
                            <span className="bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400 font-bold px-2 py-0.5 rounded-full uppercase">
                              {p.stock} Left
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'products' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Products Inventory</h2>
                  <p className="text-xs text-slate-400">Perform CRUD actions on item records</p>
                </div>
                {!productFormOpen && (
                  <button
                    onClick={() => {
                      setEditingProduct(null);
                      setPName('');
                      setPDescription('');
                      setPPrice('');
                      setPStock('');
                      setPImage('');
                      setPCategoryId('');
                      setProductFormOpen(true);
                    }}
                    className="custom-btn-primary px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    <Plus size={14} /> Add Product
                  </button>
                )}
              </div>

              {productFormOpen ? (
                <form onSubmit={handleProductSubmit} className="bg-slate-50 dark:bg-slate-955 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 max-w-2xl text-xs">
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350">
                    {editingProduct ? 'Edit Product Record' : 'Create New Product Record'}
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-400 uppercase">Product Name</label>
                      <input
                        type="text"
                        required
                        value={pName}
                        onChange={(e) => setPName(e.target.value)}
                        className="custom-input bg-white dark:bg-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-400 uppercase">Category</label>
                      <select
                        required
                        value={pCategoryId}
                        onChange={(e) => setPCategoryId(e.target.value)}
                        className="custom-input bg-white dark:bg-slate-900"
                      >
                        <option value="">Select Category</option>
                        {categories.map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="font-bold text-slate-400 uppercase">Price ($)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={pPrice}
                        onChange={(e) => setPPrice(e.target.value)}
                        className="custom-input bg-white dark:bg-slate-900"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="font-bold text-slate-400 uppercase">Stock Count</label>
                      <input
                        type="number"
                        required
                        value={pStock}
                        onChange={(e) => setPStock(e.target.value)}
                        className="custom-input bg-white dark:bg-slate-900"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-400 uppercase">Image URL</label>
                    <input
                      type="text"
                      placeholder="https://..."
                      value={pImage}
                      onChange={(e) => setPImage(e.target.value)}
                      className="custom-input bg-white dark:bg-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-400 uppercase">Description</label>
                    <textarea
                      rows={4}
                      required
                      value={pDescription}
                      onChange={(e) => setPDescription(e.target.value)}
                      className="custom-input bg-white dark:bg-slate-900"
                    ></textarea>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button type="submit" className="custom-btn-primary px-4 py-2 cursor-pointer">
                      {editingProduct ? 'Update Product' : 'Add Product'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductFormOpen(false)}
                      className="custom-btn-secondary px-4 py-2 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="overflow-x-auto border border-slate-200/50 dark:border-slate-800 rounded-2xl bg-slate-50/20 dark:bg-slate-950/20">
                  {productsLoading ? (
                    <div className="py-8 flex justify-center">
                      <div className="w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  ) : products.length === 0 ? (
                    <p className="text-center py-6 text-slate-400 text-sm">No products seeded yet.</p>
                  ) : (
                    <table className="w-full text-xs text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-900 text-slate-500 border-b dark:border-slate-800 font-semibold uppercase">
                          <th className="p-3">Product</th>
                          <th className="p-3">Category</th>
                          <th className="p-3">Price</th>
                          <th className="p-3">Stock</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map(p => (
                          <tr key={p.id} className="border-b dark:border-slate-800/80 hover:bg-slate-50/50 dark:hover:bg-slate-950/30">
                            <td className="p-3 flex items-center gap-2">
                              <img
                                src={p.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=300&auto=format&fit=crop&q=60'}
                                alt={p.name}
                                className="w-8 h-8 object-cover rounded-lg border dark:border-slate-850"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=300&auto=format&fit=crop&q=60';
                                }}
                              />
                              <span className="font-semibold text-slate-800 dark:text-slate-100 max-w-[150px] truncate">{p.name}</span>
                            </td>
                            <td className="p-3 text-slate-500">{p.category?.name}</td>
                            <td className="p-3 font-bold">${p.price.toFixed(2)}</td>
                            <td className="p-3">
                              <span className={`font-semibold px-2 py-0.5 rounded-full ${
                                p.stock === 0
                                  ? 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400 font-bold'
                                  : p.stock < 5
                                  ? 'bg-amber-100 text-amber-800 dark:bg-amber-955/30 dark:text-amber-400'
                                  : 'text-slate-700 dark:text-slate-350'
                              }`}>
                                {p.stock}
                              </span>
                            </td>
                            <td className="p-3 text-right flex justify-end gap-2.5">
                              <button onClick={() => handleEditProductClick(p)} className="p-1.5 text-slate-400 hover:text-primary-650 rounded hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer">
                                <Edit3 size={14} />
                              </button>
                              <button onClick={() => handleDeleteProduct(p.id)} className="p-1.5 text-slate-400 hover:text-red-500 rounded hover:bg-red-55 dark:hover:bg-red-950/20 cursor-pointer">
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Product Categories</h2>
                <p className="text-xs text-slate-400 font-medium">Add, delete and review category directories</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                <div className="md:col-span-2 overflow-x-auto border border-slate-200/50 dark:border-slate-800 rounded-2xl bg-slate-50/20 dark:bg-slate-950/20 text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 text-slate-500 border-b dark:border-slate-800 font-semibold uppercase">
                        <th className="p-3">Category Name</th>
                        <th className="p-3">Slug</th>
                        <th className="p-3 text-right">Delete</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((c) => (
                        <tr key={c.id} className="border-b dark:border-slate-800/80 hover:bg-slate-50/50 dark:hover:bg-slate-950/30">
                          <td className="p-3 font-semibold text-slate-805 dark:text-slate-100">{c.name}</td>
                          <td className="p-3 text-slate-500 font-mono text-[10px]">{c.slug}</td>
                          <td className="p-3 text-right flex justify-end">
                            <button
                              onClick={() => handleDeleteCategory(c.id)}
                              className="p-1.5 text-slate-400 hover:text-red-500 rounded hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <form onSubmit={handleCategorySubmit} className="bg-slate-50 dark:bg-slate-950 border border-slate-200/60 dark:border-slate-800 rounded-2xl p-5 space-y-4 text-xs">
                  <h3 className="font-bold text-slate-800 dark:text-slate-100 text-sm">Add Category</h3>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-400 uppercase">Category Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Footwear"
                      value={catName}
                      onChange={(e) => setCatName(e.target.value)}
                      className="custom-input bg-white dark:bg-slate-900"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-400 uppercase">Description</label>
                    <textarea
                      rows={3}
                      placeholder="Brief details..."
                      value={catDescription}
                      onChange={(e) => setCatDescription(e.target.value)}
                      className="custom-input bg-white dark:bg-slate-900"
                    ></textarea>
                  </div>

                  <button type="submit" className="w-full custom-btn-primary py-2.5 cursor-pointer">
                    Add Category
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Global Customer Orders</h2>
                <p className="text-xs text-slate-400 font-medium">Manage shipping and delivery status tags for client orders</p>
              </div>

              <div className="overflow-x-auto border border-slate-200/50 dark:border-slate-800 rounded-2xl bg-slate-50/20 dark:bg-slate-950/20 text-xs">
                {ordersLoading ? (
                  <div className="py-8 flex justify-center">
                    <div className="w-8 h-8 border-4 border-primary-650 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                ) : orders.length === 0 ? (
                  <p className="text-center py-6 text-slate-400 text-sm">No orders submitted by customers yet.</p>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-900 text-slate-500 border-b dark:border-slate-800 font-semibold uppercase">
                        <th className="p-3">Order ID</th>
                        <th className="p-3">Customer</th>
                        <th className="p-3">Date</th>
                        <th className="p-3">Total Due</th>
                        <th className="p-3">Payment</th>
                        <th className="p-3">Status Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((o) => (
                        <tr key={o.id} className="border-b dark:border-slate-800/80 hover:bg-slate-50/50 dark:hover:bg-slate-950/30">
                          <td className="p-3 font-mono text-[10px] text-slate-550">{o.id.slice(0, 8)}...</td>
                          <td className="p-3 font-semibold text-slate-700 dark:text-slate-200">{o.user?.name}</td>
                          <td className="p-3 text-slate-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                          <td className="p-3 font-bold">${o.totalPrice.toFixed(2)}</td>
                          <td className="p-3">
                            <span className={`inline-block font-bold px-2 py-0.5 rounded-full text-[9px] uppercase ${
                              o.isPaid
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400'
                                : 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400'
                            }`}>
                              {o.isPaid ? 'Paid' : 'Unpaid'}
                            </span>
                          </td>
                          <td className="p-3">
                            <select
                              value={o.status}
                              onChange={(e) => handleOrderStatusChange(o.id, e.target.value)}
                              className="px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none"
                            >
                              <option value="PENDING">Pending</option>
                              <option value="PROCESSING">Processing</option>
                              <option value="SHIPPED">Shipped</option>
                              <option value="DELIVERED">Delivered</option>
                              <option value="CANCELLED">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
