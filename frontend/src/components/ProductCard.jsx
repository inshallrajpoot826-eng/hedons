import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';

const ProductCard = ({ product }) => {
  const { isWishlisted, toggleWishlist } = useWishlist();
  const totalStock = product.variants?.reduce((s, v) => s + v.stock, 0) ?? product.totalStock ?? 1;
  const outOfStock = totalStock === 0;
  const wishlisted = isWishlisted(product._id);

  return (
    <div className="group relative transition-transform duration-300 hover:-translate-y-1.5">
      <div className="relative overflow-hidden bg-paper aspect-[4/5] shadow-none group-hover:shadow-xl transition-shadow duration-300">
        <Link to={`/product/${product.slug}`}>
          <img
            src={product.images?.[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {product.images?.[1] && (
            <img
              src={product.images[1]}
              alt=""
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            />
          )}
        </Link>

        <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
          {product.isNewArrival && <span className="care-tag bg-ivory text-ink">New</span>}
          {product.onSale && product.salePrice && <span className="care-tag bg-sale text-paper border-sale">Sale</span>}
          {outOfStock && <span className="care-tag bg-ink text-ivory">Out of Stock</span>}
        </div>

        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product._id);
          }}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center bg-ivory/90 hover:bg-ivory transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill={wishlisted ? '#8A5A34' : 'none'} stroke="#14120F" strokeWidth="1.5">
            <path d="M12 21s-7.5-4.6-10-9.3C.5 8 2.2 4.5 5.7 4c2.1-.3 4 .8 6.3 3 2.3-2.2 4.2-3.3 6.3-3 3.5.5 5.2 4 3.7 7.7C19.5 16.4 12 21 12 21z" />
          </svg>
        </button>
      </div>

      <Link to={`/product/${product.slug}`} className="block mt-3">
        <p className="care-tag !border-0 !p-0 text-stone mb-1">{product.category?.name}</p>
        <h3 className="font-display text-[17px] leading-snug text-ink">{product.name}</h3>
        <div className="mt-1 flex items-center gap-2">
          {product.salePrice ? (
            <>
              <span className="font-mono text-sm text-sale">Rs. {product.salePrice.toLocaleString()}</span>
              <span className="font-mono text-xs text-stone line-through">Rs. {product.price.toLocaleString()}</span>
            </>
          ) : (
            <span className="font-mono text-sm text-ink">Rs. {product.price.toLocaleString()}</span>
          )}
        </div>
      </Link>
    </div>
  );
};

export default ProductCard;
