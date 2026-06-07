import React from 'react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <h3 className="text-white text-lg font-bold mb-4">AURA SHOP</h3>
          <p className="text-sm">
            Experience premium shopping with our handpicked collection of high-quality electronics, classic fashion, and modern home decor.
          </p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Quick Links</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/catalog" className="hover:text-white transition-colors">Catalog</Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-white transition-colors">Shopping Cart</Link>
            </li>
            <li>
              <Link to="/profile" className="hover:text-white transition-colors">User Dashboard</Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Support</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <a href="#" className="hover:text-white transition-colors">Contact Us</a>
            </li>
            <li>
              <a href="#" className="hover:text-white transition-colors">FAQs</a>
            </li>
            <li>
              <a href="#" className="hover:text-white transition-colors">Shipping & Returns</a>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Newsletter</h4>
          <p className="text-sm mb-3">Subscribe to receive updates, access to exclusive deals, and more.</p>
          <div className="flex">
            <input
              type="email"
              placeholder="Enter your email"
              className="px-3 py-2 bg-slate-800 text-white rounded-l-lg focus:outline-none w-full text-sm border border-transparent focus:border-primary-500"
            />
            <button className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-r-lg text-sm font-medium transition-colors">
              Subscribe
            </button>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-8 border-t border-slate-800 text-center text-xs">
        <p>&copy; {new Date().getFullYear()} AURA Shop. All rights reserved. Developed with premium UX details.</p>
      </div>
    </footer>
  );
};
