import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/ProductCard';
import { API_URL } from '../config';
import { Star, Heart, ShoppingCart, ShieldCheck, CornerDownLeft, AlertCircle } from 'lucide-react';

export const ProductDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { addToCart, wishlistItems, addToWishlist, removeFromWishlist } = useCart();

  const [product, setProduct] = useState<any>(null);
  const [relatedProducts, setRelatedProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [quantity, setQuantity] = useState<number>(1);

  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState<string>('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSuccess, setReviewSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    fetch(`${API_URL}/products/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Product not found');
        return res.json();
      })
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });

    fetch(`${API_URL}/products/${id}/related`)
      .then((res) => res.json())
      .then((data) => setRelatedProducts(data))
      .catch((err) => console.error('Error fetching related products:', err));
  }, [id, reviewSuccess]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <AlertCircle size={48} className="mx-auto text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Product Not Found</h2>
        <p className="text-slate-500 mt-2">The product you are trying to view does not exist or has been removed.</p>
        <Link to="/catalog" className="inline-block mt-6 custom-btn-primary">
          Back to Catalog
        </Link>
      </div>
    );
  }

  const isWishlisted = wishlistItems.some((x) => x.id === product.id);

  const handleWishlistToggle = () => {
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

  const handleAddToCart = () => {
    addToCart(
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: quantity,
        image: product.image,
        stock: product.stock
      },
      quantity
    );
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setReviewError(null);
    setReviewSuccess(false);

    try {
      const response = await fetch(`${API_URL}/products/${product.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`
        },
        body: JSON.stringify({ rating, comment })
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit review');
      }

      setReviewSuccess(true);
      setComment('');
      setRating(5);
    } catch (err: any) {
      setReviewError(err.message || 'Server error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-16">
      <div className="text-left">
        <Link to="/catalog" className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-primary-600 transition-colors">
          <CornerDownLeft size={16} /> Back to Catalog
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-3xl p-6 sm:p-8 shadow-sm">
        <div className="aspect-square bg-slate-100 dark:bg-slate-955 rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800">
          <img
            src={product.image || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=60'}
            alt={product.name}
            className="w-full h-full object-cover object-center"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop&q=60';
            }}
          />
        </div>

        <div className="space-y-6 text-left">
          <div className="space-y-2">
            <span className="text-xs font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-950/40 px-2.5 py-1 rounded-md uppercase tracking-wider">
              {product.category?.name}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 dark:text-slate-100 leading-tight">
              {product.name}
            </h1>
            <div className="flex items-center gap-2">
              <div className="flex text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    fill={i < Math.round(product.rating) ? '#f59e0b' : 'none'}
                    className={i < Math.round(product.rating) ? 'text-amber-400' : 'text-slate-300 dark:text-slate-700'}
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-350">{product.rating.toFixed(1)}</span>
              <span className="text-sm text-slate-400">({product.numReviews} Reviews)</span>
            </div>
          </div>

          <div className="border-y border-slate-100 dark:border-slate-800/80 py-4 flex justify-between items-center">
            <div>
              <p className="text-sm text-slate-400 font-medium">Price</p>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-slate-50">${product.price.toFixed(2)}</p>
            </div>

            <div>
              <p className="text-sm text-slate-400 text-right font-medium">Availability</p>
              {product.stock > 0 ? (
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/20 px-2.5 py-1 rounded-md">
                  In Stock ({product.stock} items left)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-red-600 bg-red-50 dark:bg-red-950/20 px-2.5 py-1 rounded-md">
                  Out of Stock
                </span>
              )}
            </div>
          </div>

          <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm">
            {product.description}
          </p>

          {product.stock > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-slate-500">Qty:</span>
                <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-950">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-3.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 text-base font-bold cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-4 text-sm font-bold text-slate-850 dark:text-slate-100">{quantity}</span>
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-3.5 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 text-base font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={handleAddToCart}
                  className="flex-1 custom-btn-primary"
                >
                  <ShoppingCart size={18} /> Add to Cart
                </button>
                <button
                  onClick={handleWishlistToggle}
                  className={`p-3 border rounded-xl transition-all cursor-pointer ${
                    isWishlisted
                      ? 'border-red-500 text-red-500 bg-red-50 dark:bg-red-950/20'
                      : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <Heart size={20} fill={isWishlisted ? '#ef4444' : 'none'} />
                </button>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-400">
            <ShieldCheck size={16} className="text-emerald-500" />
            <span>Guaranteed safe payment. 1-year coverage warranty.</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start text-left">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 border-b border-slate-150 dark:border-slate-800 pb-3">
            Customer Reviews ({product.reviews?.length || 0})
          </h2>

          {product.reviews && product.reviews.length > 0 ? (
            <div className="space-y-4">
              {product.reviews.map((rev: any) => (
                <div key={rev.id} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl p-5 space-y-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{rev.userName}</p>
                      <p className="text-xs text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          fill={i < rev.rating ? '#f59e0b' : 'none'}
                          className={i < rev.rating ? 'text-amber-400' : 'text-slate-200 dark:text-slate-800'}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-350 italic">"{rev.comment}"</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/80 rounded-2xl text-slate-400 text-sm">
              No reviews yet. Be the first to share your experience!
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 space-y-4">
          <h3 className="font-bold text-slate-800 dark:text-slate-100">Write a Review</h3>

          {user ? (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              {reviewSuccess && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl text-xs font-medium border border-emerald-100 dark:border-emerald-900">
                  Review submitted successfully!
                </div>
              )}
              {reviewError && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-xl text-xs font-medium border border-red-100 dark:border-red-900">
                  {reviewError}
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase">Rating</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  <option value="5">5 Stars - Excellent</option>
                  <option value="4">4 Stars - Very Good</option>
                  <option value="3">3 Stars - Average</option>
                  <option value="2">2 Stars - Poor</option>
                  <option value="1">1 Star - Terrible</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase">Comment</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Share details of your experience with this product..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:border-primary-500"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full custom-btn-primary"
              >
                Submit Review
              </button>
            </form>
          ) : (
            <div className="text-center py-6 text-slate-500 text-xs">
              Please{' '}
              <Link to="/login" className="text-primary-600 hover:underline font-semibold">
                sign in
              </Link>{' '}
              to write a customer review.
            </div>
          )}
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="text-left space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">Related Products</h2>
            <p className="text-sm text-slate-500">Other trending products you might like</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
