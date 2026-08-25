import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Cart = () => {
  const { cart, updateQuantity, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="container-hedons py-24 text-center">
        <p className="font-display text-2xl mb-4">Log in to view your cart</p>
        <Link to="/login" className="btn-primary">
          Log In
        </Link>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="container-hedons py-24 text-center">
        <p className="font-display text-2xl mb-2">Your cart is empty</p>
        <p className="text-stone text-sm mb-6">Looks like you haven't added anything yet.</p>
        <Link to="/shop" className="btn-primary">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container-hedons py-10">
      <h1 className="font-display text-4xl mb-8">Your Cart</h1>
      <div className="grid md:grid-cols-[1fr_340px] gap-12">
        <div className="stitch-line divide-y divide-line/10">
          {cart.items.map((item) => (
            <div key={item._id} className="flex gap-4 py-6">
              <Link to={`/product/${item.product.slug}`} className="w-24 h-32 bg-paper overflow-hidden shrink-0">
                <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
              </Link>
              <div className="flex-1">
                <Link to={`/product/${item.product.slug}`} className="font-display text-lg">
                  {item.product.name}
                </Link>
                <p className="text-stone text-sm mt-1">
                  {item.color} / {item.size}
                </p>
                <p className="font-mono text-sm mt-1">Rs. {item.unitPrice.toLocaleString()}</p>
                {item.quantity > item.availableStock && (
                  <p className="text-sale text-xs mt-1">Only {item.availableStock} left — please reduce quantity.</p>
                )}
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-ink w-fit">
                    <button onClick={() => updateQuantity(item._id, item.quantity - 1)} className="w-8 h-8">
                      −
                    </button>
                    <span className="w-8 text-center font-mono text-sm">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      disabled={item.quantity >= item.availableStock}
                      className="w-8 h-8 disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                  <button onClick={() => removeItem(item._id)} className="care-tag !text-[10px] text-stone hover:text-sale">
                    Remove
                  </button>
                </div>
              </div>
              <p className="font-mono text-sm shrink-0">Rs. {item.lineTotal.toLocaleString()}</p>
            </div>
          ))}
        </div>

        <div className="bg-paper p-6 h-fit">
          <h2 className="font-display text-xl mb-4">Order Summary</h2>
          <div className="flex justify-between text-sm mb-2">
            <span className="text-stone">Subtotal</span>
            <span className="font-mono">Rs. {cart.subtotal.toLocaleString()}</span>
          </div>
          <p className="text-xs text-stone mb-4">Shipping and any discount are calculated at checkout.</p>
          <button
            onClick={() => navigate('/checkout')}
            disabled={cart.items.some((i) => i.quantity > i.availableStock)}
            className="btn-primary w-full"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
