import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Star, Heart, ShoppingBag } from 'lucide-react';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    description: string;
    price: number;
    stock: number;
    image: string;
    rating: number;
    numReviews: number;
  };
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addToCart, wishlistItems, addToWishlist, removeFromWishlist } = useCart();

  const isWishlisted = wishlistItems.some((x) => x.id === product.id);

  const handleWishlistClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isWishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        stock: product.stock,
        rating: product.rating
      });
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock > 0) {
      addToCart(
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: 1,
          image: product.image,
          stock: product.stock
        },
        1
      );
    }
  };

  return (
    <div className="group relative bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl overflow-hidden hover:shadow-xl hover:shadow-primary-500/5 dark:hover:shadow-primary-500/10 transition-all duration-300 flex flex-col h-full">
      <Link to={`/products/${product.id}`} className="relative block overflow-hidden aspect-square bg-slate-100 dark:bg-slate-955">
        <img
          src={product.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=60'}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          onError={(e) => {
            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=60';
          }}
        />

        <button
          onClick={handleWishlistClick}
          className="absolute top-3 right-3 p-2 rounded-xl bg-white/80 dark:bg-slate-900/80 hover:bg-white dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-red-500 dark:hover:text-red-400 backdrop-blur-sm border border-slate-200/20 shadow-md transition-colors cursor-pointer"
        >
          <Heart size={16} fill={isWishlisted ? '#ef4444' : 'none'} className={isWishlisted ? 'text-red-500' : ''} />
        </button>

        {product.stock <= 0 ? (
          <span className="absolute bottom-3 left-3 bg-red-600 text-white font-semibold text-[10px] uppercase tracking-wider px-2 py-1 rounded-md">
            Out of Stock
          </span>
        ) : product.stock < 5 ? (
          <span className="absolute bottom-3 left-3 bg-amber-500 text-white font-semibold text-[10px] uppercase tracking-wider px-2 py-1 rounded-md">
            Only {product.stock} Left
          </span>
        ) : null}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <Link to={`/products/${product.id}`} className="block flex-1 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 line-clamp-2 h-10 mb-1 leading-snug">
            {product.name}
          </h3>

          <div className="flex items-center gap-1 mb-3">
            <div className="flex text-amber-400">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  size={12}
                  fill={i < Math.round(product.rating) ? '#f59e0b' : 'none'}
                  className={i < Math.round(product.rating) ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'}
                />
              ))}
            </div>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              ({product.numReviews})
            </span>
          </div>
        </Link>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <div>
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">Price</span>
            <p className="text-base font-bold text-slate-900 dark:text-slate-50">${product.price.toFixed(2)}</p>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className={`p-2.5 rounded-xl transition-all duration-200 cursor-pointer flex items-center justify-center ${
              product.stock <= 0
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                : 'bg-primary-600 hover:bg-primary-700 text-white shadow-md shadow-primary-500/10 active:scale-90'
            }`}
            title={product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
          >
            <ShoppingBag size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};
