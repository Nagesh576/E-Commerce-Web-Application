import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { SlidersHorizontal, ArrowUpDown, RefreshCw, Star } from 'lucide-react';
import { API_URL } from '../config';

export const CatalogPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [page, setPage] = useState<number>(1);
  const [pages, setPages] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);

  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>('newest');

  useEffect(() => {
    fetch(`${API_URL}/categories`)
      .then((res) => res.json())
      .then((data) => setCategories(data))
      .catch((err) => console.error('Error fetching categories:', err));
  }, []);

  useEffect(() => {
    const categorySlug = searchParams.get('category');
    if (categorySlug && categories.length > 0) {
      const match = categories.find((c) => c.slug === categorySlug);
      if (match) setSelectedCategory(match.id);
    }
  }, [searchParams, categories]);

  useEffect(() => {
    setLoading(true);
    const keyword = searchParams.get('keyword') || '';
    const category = selectedCategory || '';

    let url = `${API_URL}/products?page=${page}&pageSize=6&sortBy=${sortBy}`;
    if (keyword) url += `&keyword=${encodeURIComponent(keyword)}`;
    if (category) url += `&category=${category}`;
    if (minPrice) url += `&minPrice=${minPrice}`;
    if (maxPrice) url += `&maxPrice=${maxPrice}`;
    if (selectedRating > 0) url += `&rating=${selectedRating}`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products || []);
        setPages(data.pages || 1);
        setTotal(data.total || 0);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error fetching products:', err);
        setLoading(false);
      });
  }, [searchParams, page, selectedCategory, minPrice, maxPrice, selectedRating, sortBy]);

  const handleResetFilters = () => {
    setSelectedCategory('');
    setMinPrice('');
    setMaxPrice('');
    setSelectedRating(0);
    setSortBy('newest');
    setSearchParams({});
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 text-left">Product Catalog</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 text-left">
            Showing {products.length} of {total} items {searchParams.get('keyword') && `for "${searchParams.get('keyword')}"`}
          </p>
        </div>

        <div className="flex items-center gap-2 self-stretch md:self-auto justify-end">
          <ArrowUpDown size={16} className="text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
          >
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating_desc">Average Rating</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        <aside className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <SlidersHorizontal size={16} /> Filters
            </h2>
            <button
              onClick={handleResetFilters}
              className="text-xs font-semibold text-primary-600 dark:text-primary-400 flex items-center gap-1 hover:underline cursor-pointer"
            >
              <RefreshCw size={12} /> Reset
            </button>
          </div>

          <div className="space-y-2.5 text-left">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Category</h3>
            <div className="space-y-1.5">
              <label className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="radio"
                  name="category"
                  checked={selectedCategory === ''}
                  onChange={() => {
                    setSelectedCategory('');
                    setPage(1);
                  }}
                  className="rounded text-primary-600 focus:ring-primary-500"
                />
                <span>All Categories</span>
              </label>

              {categories.map((cat) => (
                <label key={cat.id} className="flex items-center gap-2.5 text-sm text-slate-600 dark:text-slate-300 cursor-pointer">
                  <input
                    type="radio"
                    name="category"
                    checked={selectedCategory === cat.id}
                    onChange={() => {
                      setSelectedCategory(cat.id);
                      setPage(1);
                    }}
                    className="rounded text-primary-600 focus:ring-primary-500"
                  />
                  <span>{cat.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 text-left">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Price Range ($)</h3>
            <div className="flex gap-2.5">
              <input
                type="number"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:outline-none focus:border-primary-500 text-slate-800 dark:text-slate-200"
              />
              <input
                type="number"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm focus:outline-none focus:border-primary-500 text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          <div className="space-y-2.5 text-left">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">Minimum Rating</h3>
            <div className="flex flex-col gap-1.5">
              {[4, 3, 2, 1].map((stars) => (
                <button
                  key={stars}
                  onClick={() => {
                    setSelectedRating(stars);
                    setPage(1);
                  }}
                  className={`flex items-center gap-2 text-sm px-2 py-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left cursor-pointer w-full ${
                    selectedRating === stars ? 'bg-slate-100 dark:bg-slate-800 font-semibold text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <div className="flex text-amber-400">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={14}
                        fill={i < stars ? '#f59e0b' : 'none'}
                        className={i < stars ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'}
                      />
                    ))}
                  </div>
                  <span>& Up</span>
                </button>
              ))}
            </div>
          </div>
        </aside>

        <main className="lg:col-span-3 space-y-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-4">
                  <div className="bg-slate-200 dark:bg-slate-800 aspect-square w-full rounded-xl"></div>
                  <div className="bg-slate-200 dark:bg-slate-800 h-4 w-3/4 rounded"></div>
                  <div className="bg-slate-200 dark:bg-slate-800 h-4 w-1/2 rounded"></div>
                </div>
              ))}
            </div>
          ) : products.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {pages > 1 && (
                <div className="flex justify-center items-center gap-2 pt-6 border-t border-slate-100 dark:border-slate-800/80">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Previous
                  </button>
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Page {page} of {pages}
                  </span>
                  <button
                    disabled={page === pages}
                    onClick={() => setPage(page + 1)}
                    className="px-4 py-2 border border-slate-200 dark:border-slate-800 text-sm font-medium text-slate-700 dark:text-slate-300 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl">
              <SlidersHorizontal className="mx-auto text-slate-300 dark:text-slate-700 mb-4" size={40} />
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">No Products Found</h3>
              <p className="text-sm text-slate-500 max-w-xs mx-auto mt-1">
                Try widening your price range or clearing search criteria to browse all items.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
