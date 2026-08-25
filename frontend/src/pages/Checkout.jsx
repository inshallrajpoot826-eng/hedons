import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const PROVINCES = ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Gilgit-Baltistan', 'Islamabad Capital Territory', 'Azad Kashmir'];

const Checkout = () => {
  const { cart, clearCart, refreshCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const defaultAddress = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const [address, setAddress] = useState({
    fullName: defaultAddress?.fullName || user?.name || '',
    phone: defaultAddress?.phone || user?.phone || '',
    email: user?.email || '',
    addressLine: defaultAddress?.addressLine || '',
    city: defaultAddress?.city || '',
    province: defaultAddress?.province || 'Punjab',
    postalCode: defaultAddress?.postalCode || '',
  });
  const [couponInput, setCouponInput] = useState('');
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const subtotal = cart.subtotal;
  const discount = coupon?.discount || 0;
  const shipping = subtotal - discount >= 5000 ? 0 : 250;
  const total = subtotal - discount + shipping;

  const applyCoupon = async () => {
    setCouponError('');
    try {
      const { data } = await api.post('/coupons/validate', { code: couponInput, subtotal });
      setCoupon(data);
      showToast(`Coupon ${data.code} applied.`);
    } catch (err) {
      setCoupon(null);
      setCouponError(err.response?.data?.message || 'Invalid coupon.');
    }
  };

  const placeOrder = async (e) => {
    e.preventDefault();
    setError('');
    setPlacing(true);
    try {
      const { data } = await api.post('/orders', {
        shippingAddress: address,
        couponCode: coupon?.code || null,
        paymentMethod: 'COD',
      });
      await refreshCart();
      showToast('Order placed successfully.');
      navigate(`/account/orders/${data.order._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not place order.');
    } finally {
      setPlacing(false);
    }
  };

  if (!cart.items.length) {
    return (
      <div className="container-hedons py-24 text-center">
        <p className="font-display text-2xl mb-4">Your cart is empty</p>
        <button onClick={() => navigate('/shop')} className="btn-primary">
          Shop Now
        </button>
      </div>
    );
  }

  return (
    <div className="container-hedons py-10">
      <h1 className="font-display text-4xl mb-8">Checkout</h1>
      <div className="grid md:grid-cols-[1fr_360px] gap-12">
        <form onSubmit={placeOrder} id="checkout-form" className="space-y-6">
          <div>
            <h2 className="font-display text-xl mb-4">Shipping Address</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <input required placeholder="Full Name" value={address.fullName} onChange={(e) => setAddress({ ...address, fullName: e.target.value })} className="input-hedons sm:col-span-2" />
              <input required placeholder="Phone Number" value={address.phone} onChange={(e) => setAddress({ ...address, phone: e.target.value })} className="input-hedons" />
              <input required type="email" placeholder="Email" value={address.email} onChange={(e) => setAddress({ ...address, email: e.target.value })} className="input-hedons" />
              <input required placeholder="Street Address" value={address.addressLine} onChange={(e) => setAddress({ ...address, addressLine: e.target.value })} className="input-hedons sm:col-span-2" />
              <input required placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} className="input-hedons" />
              <select value={address.province} onChange={(e) => setAddress({ ...address, province: e.target.value })} className="input-hedons">
                {PROVINCES.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </select>
              <input placeholder="Postal Code (optional)" value={address.postalCode} onChange={(e) => setAddress({ ...address, postalCode: e.target.value })} className="input-hedons" />
            </div>
          </div>

          <div>
            <h2 className="font-display text-xl mb-4">Payment Method</h2>
            <div className="care-tag !justify-start bg-paper w-full py-4 !px-4">Cash on Delivery (COD)</div>
            <p className="text-xs text-stone mt-2">Online payment methods will be available soon.</p>
          </div>
        </form>

        <div className="bg-paper p-6 h-fit space-y-4">
          <h2 className="font-display text-xl">Order Summary</h2>
          <div className="space-y-3 max-h-56 overflow-y-auto stitch-line pb-4">
            {cart.items.map((item) => (
              <div key={item._id} className="flex justify-between text-sm">
                <span className="text-stone">
                  {item.product.name} ({item.color}/{item.size}) × {item.quantity}
                </span>
                <span className="font-mono">Rs. {item.lineTotal.toLocaleString()}</span>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              placeholder="Coupon code"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
              className="input-hedons !py-2 text-sm"
            />
            <button type="button" onClick={applyCoupon} className="care-tag shrink-0">
              Apply
            </button>
          </div>
          {couponError && <p className="text-sale text-xs">{couponError}</p>}

          <div className="space-y-2 text-sm pt-2">
            <div className="flex justify-between">
              <span className="text-stone">Subtotal</span>
              <span className="font-mono">Rs. {subtotal.toLocaleString()}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-rust">
                <span>Discount ({coupon.code})</span>
                <span className="font-mono">− Rs. {discount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-stone">Shipping</span>
              <span className="font-mono">{shipping === 0 ? 'Free' : `Rs. ${shipping.toLocaleString()}`}</span>
            </div>
            <div className="flex justify-between font-display text-lg pt-2 stitch-line !border-ink/20">
              <span>Total</span>
              <span className="font-mono">Rs. {total.toLocaleString()}</span>
            </div>
          </div>

          {error && <p className="care-tag !border-sale text-sale w-full">{error}</p>}

          <button type="submit" form="checkout-form" disabled={placing} className="btn-primary w-full">
            {placing ? 'Placing Order...' : 'Place Order (COD)'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
