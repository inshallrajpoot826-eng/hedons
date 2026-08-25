import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';
import useSEO from '../utils/useSEO';

const ProductDetail = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const { showToast } = useToast();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState(0);
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState('description');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [reviews, setReviews] = useState({ reviews: [], average: 0, count: 0 });
  const [reviewForm, setReviewForm] = useState({ rating: 5, text: '' });
  const [reviewSubmitting, setReviewSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const { data } = await api.get(`/products/${slug}`);
        if (cancelled) return;
        setProduct(data.product);
        setRelated(data.related);
        const colors = [...new Set(data.product.variants.map((v) => v.color))];
        setColor(colors[0] || '');
        setActiveImage(0);
        setQuantity(1);

        try {
          const reviewsRes = await api.get(`/reviews/product/${data.product._id}`);
          if (!cancelled) setReviews(reviewsRes.data);
        } catch {
          // Reviews are supplementary - a failure here shouldn't block the product page.
        }
      } catch {
        if (!cancelled) setProduct(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Hooks must run unconditionally on every render (Rules of Hooks) - called here,
  // before any early returns below, guarding internally for a not-yet-loaded product.
  useSEO({
    title: product?.name,
    description: product?.shortDescription || product?.description?.slice(0, 155),
    image: product?.images?.[0],
    canonical: product ? `${window.location.origin}/product/${product.slug}` : undefined,
  });

  const submitReview = async (e) => {
    e.preventDefault();
    setReviewSubmitting(true);
    try {
      await api.post('/reviews', { productId: product._id, ...reviewForm });
      showToast('Review submitted — thank you.');
      setReviewForm({ rating: 5, text: '' });
      const { data } = await api.get(`/reviews/product/${product._id}`);
      setReviews(data);
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not submit review.', 'error');
    } finally {
      setReviewSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="container-hedons py-16 grid md:grid-cols-2 gap-12">
        <div className="skeleton aspect-[4/5]" />
        <div className="space-y-4">
          <div className="skeleton h-8 w-2/3" />
          <div className="skeleton h-5 w-1/3" />
          <div className="skeleton h-24 w-full" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-hedons py-24 text-center">
        <p className="font-display text-2xl mb-4">Product not found</p>
        <button onClick={() => navigate('/shop')} className="btn-secondary">
          Back to Shop
        </button>
      </div>
    );
  }

  const colors = [...new Set(product.variants.map((v) => v.color))];
  const sizesForColor = product.variants.filter((v) => v.color === color).map((v) => v.size);
  const selectedVariant = product.variants.find((v) => v.color === color && v.size === size);
  const totalStock = product.variants.reduce((s, v) => s + v.stock, 0);
  const wishlisted = isWishlisted(product._id);

  const handleAddToCart = async (buyNow = false) => {
    if (!selectedVariant) {
      showToast('Please select a size and color.', 'error');
      return;
    }
    if (selectedVariant.stock < quantity) {
      showToast('Selected quantity exceeds available stock.', 'error');
      return;
    }
    setSubmitting(true);
    const ok = await addToCart(product._id, selectedVariant._id, quantity);
    setSubmitting(false);
    if (ok && buyNow) navigate('/cart');
  };

  return (
    <div className="container-hedons py-10">
      <div className="grid md:grid-cols-2 gap-12">
        {/* GALLERY */}
        <div>
          <div className="aspect-[4/5] bg-paper overflow-hidden mb-3 hero-image-in">
            <img src={product.images[activeImage]} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 hover:scale-105" />
          </div>
          <div className="flex gap-2">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setActiveImage(i)}
                className={`w-16 h-20 overflow-hidden border ${activeImage === i ? 'border-ink' : 'border-transparent'}`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* INFO */}
        <div>
          <p className="care-tag text-stone mb-2">{product.category?.name} · SKU {product.sku}</p>
          <h1 className="font-display text-3xl md:text-4xl mb-3">{product.name}</h1>

          <div className="flex items-center gap-3 mb-6">
            {product.salePrice ? (
              <>
                <span className="font-mono text-xl text-sale">Rs. {product.salePrice.toLocaleString()}</span>
                <span className="font-mono text-base text-stone line-through">Rs. {product.price.toLocaleString()}</span>
                <span className="care-tag bg-sale text-paper border-sale">
                  {Math.round(100 - (product.salePrice / product.price) * 100)}% OFF
                </span>
              </>
            ) : (
              <span className="font-mono text-xl">Rs. {product.price.toLocaleString()}</span>
            )}
          </div>

          <p className="text-stone text-[15px] leading-relaxed mb-6">{product.shortDescription}</p>

          {/* Color */}
          <div className="mb-5">
            <p className="care-tag !border-0 !p-0 text-stone mb-2">Color: {color}</p>
            <div className="flex gap-2">
              {colors.map((c) => {
                const swatch = product.variants.find((v) => v.color === c);
                return (
                  <button
                    key={c}
                    onClick={() => {
                      setColor(c);
                      setSize('');
                    }}
                    title={c}
                    className={`w-9 h-9 rounded-full border-2 ${color === c ? 'border-ink' : 'border-transparent'}`}
                    style={{ backgroundColor: swatch?.colorHex }}
                  />
                );
              })}
            </div>
          </div>

          {/* Size */}
          <div className="mb-6">
            <p className="care-tag !border-0 !p-0 text-stone mb-2">Size</p>
            <div className="flex flex-wrap gap-2">
              {[...new Set(product.variants.map((v) => v.size))].map((s) => {
                const variant = product.variants.find((v) => v.color === color && v.size === s);
                const available = variant && variant.stock > 0;
                const inColorSet = sizesForColor.includes(s);
                return (
                  <button
                    key={s}
                    disabled={!inColorSet || !available}
                    onClick={() => setSize(s)}
                    className={`care-tag !text-xs w-12 justify-center relative ${
                      size === s ? 'bg-ink text-ivory' : ''
                    } ${!inColorSet || !available ? 'opacity-30 cursor-not-allowed line-through' : ''}`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
            {size && selectedVariant && selectedVariant.stock === 0 && (
              <p className="text-sale text-xs mt-2 care-tag !border-sale !text-sale">Out of Stock</p>
            )}
            {size && selectedVariant && selectedVariant.stock > 0 && selectedVariant.stock <= 5 && (
              <p className="text-rust text-xs mt-2">Only {selectedVariant.stock} left in stock</p>
            )}
          </div>

          {/* Quantity */}
          <div className="mb-8">
            <p className="care-tag !border-0 !p-0 text-stone mb-2">Quantity</p>
            <div className="flex items-center border border-ink w-fit">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="w-9 h-9">
                −
              </button>
              <span className="w-10 text-center font-mono text-sm">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(selectedVariant?.stock || 1, q + 1))}
                className="w-9 h-9"
              >
                +
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <button
              onClick={() => handleAddToCart(false)}
              disabled={submitting || totalStock === 0}
              className="btn-primary flex-1"
            >
              {totalStock === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <button
              onClick={() => handleAddToCart(true)}
              disabled={submitting || totalStock === 0}
              className="btn-secondary flex-1"
            >
              Buy Now
            </button>
          </div>
          <button onClick={() => toggleWishlist(product._id)} className="care-tag w-full justify-center py-3">
            {wishlisted ? '♥ In Wishlist' : '♡ Add to Wishlist'}
          </button>

          {/* Tabs */}
          <div className="mt-10 stitch-line">
            <div className="flex gap-6 pt-5 care-tag !border-0 !p-0">
              {['description', 'shipping', 'returns'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`pb-2 border-b-2 ${tab === t ? 'border-ink' : 'border-transparent text-stone'}`}
                >
                  {t === 'description' ? 'Details' : t === 'shipping' ? 'Shipping' : 'Returns'}
                </button>
              ))}
            </div>
            <div className="pt-4 text-sm text-stone leading-relaxed">
              {tab === 'description' && product.description}
              {tab === 'shipping' && product.shippingInfo}
              {tab === 'returns' && product.returnInfo}
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-24">
          <h2 className="font-display text-3xl mb-8">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      )}

      <div className="mt-24 max-w-2xl">
        <h2 className="font-display text-3xl mb-2">Reviews</h2>
        {reviews.count > 0 ? (
          <p className="text-stone text-sm mb-8">
            {reviews.average} / 5 average · {reviews.count} review{reviews.count === 1 ? '' : 's'}
          </p>
        ) : (
          <p className="text-stone text-sm mb-8">No reviews yet.</p>
        )}

        <div className="stitch-line divide-y divide-line/10 mb-8">
          {reviews.reviews.map((r) => (
            <div key={r._id} className="py-4">
              <p className="text-sm">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>
              <p className="text-sm text-stone mt-1">{r.text}</p>
              <p className="care-tag !border-0 !p-0 !text-[10px] text-stone mt-2">
                {r.customer?.name} · Verified Purchase · {new Date(r.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>

        {user ? (
          <form onSubmit={submitReview} className="space-y-3 bg-paper p-5">
            <h3 className="font-display text-lg">Write a Review</h3>
            <p className="text-xs text-stone">Only customers who purchased this item can leave a review.</p>
            <select
              value={reviewForm.rating}
              onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              className="input-hedons !w-auto"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} Star{n === 1 ? '' : 's'}</option>
              ))}
            </select>
            <textarea
              required
              placeholder="Share your experience with this product"
              value={reviewForm.text}
              onChange={(e) => setReviewForm({ ...reviewForm, text: e.target.value })}
              className="input-hedons h-24"
            />
            <button disabled={reviewSubmitting} className="btn-secondary">
              {reviewSubmitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        ) : (
          <p className="text-stone text-sm">Log in to write a review.</p>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
