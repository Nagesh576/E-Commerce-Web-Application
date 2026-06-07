import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { ArrowRight, Sparkles, TrendingUp, Truck, ShieldCheck } from 'lucide-react';
import { API_URL } from '../config';

export const HomePage: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    fetch(`${API_URL}/products?pageSize=4`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data.products || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-16 pb-16">
      <section className="relative overflow-hidden bg-slate-900 text-white rounded-3xl mx-4 sm:mx-6 lg:mx-8 my-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,#3b82f6,transparent_60%)] opacity-30"></div>
        <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-primary-600/20 rounded-full blur-3xl"></div>

        <div className="max-w-7xl mx-auto px-6 py-20 md:py-28 relative z-10 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold text-primary-300 border border-white/10">
              <Sparkles size={12} /> Introducing Aura Collections
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-none tracking-tight">
              Elevate Your <br />
              <span className="bg-gradient-to-r from-primary-400 to-indigo-400 bg-clip-text text-transparent">
                Everyday Aesthetics
              </span>
            </h1>
            <p className="text-slate-300 text-base sm:text-lg max-w-md">
              Discover a handpicked collection of modern gadgets, premium clothing, and handcrafted home accessories built to inspire.
            </p>
            <div className="flex gap-4 pt-2">
              <Link to="/catalog" className="custom-btn-primary">
                Shop Collection <ArrowRight size={16} />
              </Link>
              <Link to="/catalog?category=electronics" className="custom-btn-secondary bg-transparent dark:bg-transparent text-white dark:text-white border-white/20 hover:bg-white/10 dark:hover:bg-white/10">
                Explore Gadgets
              </Link>
            </div>
          </div>
          <div className="hidden md:block relative">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border border-white/10 relative group">
              <img
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80"
                alt="Featured Headphone"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex flex-col justify-end p-6">
                <span className="text-[10px] uppercase font-bold tracking-widest text-primary-400">Featured Product</span>
                <h3 className="text-lg font-bold text-white">Premium Wireless Headphones</h3>
                <p className="text-sm text-slate-300">$199.99</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 bg-white dark:bg-slate-900 border border-slate-200/55 dark:border-slate-800/80 rounded-2xl p-8 shadow-sm">
          <div className="flex gap-4 items-start text-left">
            <div className="p-3 bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 rounded-xl">
              <Truck size={24} />
            </div>
            <div>
              <h4 className="font-semibold text-slate-800 dark:text-slate-100">Free Express Delivery</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400">Complementary shipping on orders over $150. Safe packaging.</p>
            </div>
          </div>
          <div className="flex gap-4 items-start text-left">
            <div className="p-3 bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 rounded-xl">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h4 className="font-semibold text-slate-800 dark:text-slate-100">Secure Checkout</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400">100% secure payment gateways powered by Stripe mock services.</p>
            </div>
          </div>
          <div className="flex gap-4 items-start text-left">
            <div className="p-3 bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 rounded-xl">
              <TrendingUp size={24} />
            </div>
            <div>
              <h4 className="font-semibold text-slate-800 dark:text-slate-100">Curated Categories</h4>
              <p className="text-sm text-slate-500 dark:text-slate-400">Strict quality assurance on items listed in categories catalog.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center md:text-left mb-8 flex justify-between items-end">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100">Browse Categories</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Find products categorized by usage area</p>
          </div>
          <Link to="/catalog" className="text-sm font-semibold text-primary-600 hover:text-primary-500 flex items-center gap-1">
            See all <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <Link to="/catalog?category=electronics" className="group relative h-60 rounded-2xl overflow-hidden shadow-md">
            <img
              src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=80"
              alt="Electronics"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=80';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent flex flex-col justify-end p-6 text-left">
              <h3 className="text-lg font-bold text-white">Electronics</h3>
              <p className="text-xs text-slate-300">Modern gadgets and peripherals</p>
            </div>
          </Link>
          <Link to="/catalog?category=fashion" className="group relative h-60 rounded-2xl overflow-hidden shadow-md">
            <img
              src="https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&auto=format&fit=crop&q=80"
              alt="Fashion"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&auto=format&fit=crop&q=80';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent flex flex-col justify-end p-6 text-left">
              <h3 className="text-lg font-bold text-white">Fashion</h3>
              <p className="text-xs text-slate-300">Classic apparel and footwear</p>
            </div>
          </Link>
          <Link to="/catalog?category=home-kitchen" className="group relative h-60 rounded-2xl overflow-hidden shadow-md">
            <img
              src="https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&auto=format&fit=crop&q=80"
              alt="Home & Kitchen"
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=500&auto=format&fit=crop&q=80';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent flex flex-col justify-end p-6 text-left">
              <h3 className="text-lg font-bold text-white">Home & Kitchen</h3>
              <p className="text-xs text-slate-300">Handcrafted ceramics and accessories</p>
            </div>
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center md:text-left mb-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100">Featured Products</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">Discover some of our trending and premium items</p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-4">
                <div className="bg-slate-200 dark:bg-slate-800 aspect-square w-full rounded-xl"></div>
                <div className="bg-slate-200 dark:bg-slate-800 h-4 w-3/4 rounded"></div>
                <div className="bg-slate-200 dark:bg-slate-800 h-4 w-1/2 rounded"></div>
              </div>
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-500">No products available at the moment.</p>
          </div>
        )}
      </section>
    </div>
  );
};
