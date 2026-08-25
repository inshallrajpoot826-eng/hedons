import React from 'react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

const Wishlist = () => {
  const { products } = useWishlist();
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="container-hedons py-24 text-center">
        <p className="font-display text-2xl mb-4">Log in to view your wishlist</p>
        <Link to="/login" className="btn-primary">
          Log In
        </Link>
      </div>
    );
  }

  return (
    <div className="container-hedons py-10">
      <h1 className="font-display text-4xl mb-8">Your Wishlist</h1>
      {products.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-stone mb-6">Nothing saved yet.</p>
          <Link to="/shop" className="btn-primary">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
