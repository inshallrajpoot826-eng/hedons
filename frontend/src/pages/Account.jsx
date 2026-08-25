import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api from '../services/api';

const STATUS_COLORS = {
  Pending: 'text-stone',
  Confirmed: 'text-rust',
  Processing: 'text-rust',
  Shipped: 'text-ink',
  Delivered: 'text-rust',
  Cancelled: 'text-sale',
};

const Account = () => {
  const { user, logout, setUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [profile, setProfile] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [newAddress, setNewAddress] = useState({ label: 'Home', fullName: '', phone: '', addressLine: '', city: '', province: 'Punjab', postalCode: '', isDefault: false });

  useEffect(() => {
    api.get('/orders').then(({ data }) => setOrders(data.orders));
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    const { data } = await api.put('/auth/profile', profile);
    setUser((u) => ({ ...u, ...data.user }));
    showToast('Profile updated.');
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/change-password', passwords);
      setPasswords({ currentPassword: '', newPassword: '' });
      showToast('Password changed.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not change password.', 'error');
    }
  };

  const addAddress = async (e) => {
    e.preventDefault();
    const { data } = await api.post('/auth/addresses', newAddress);
    setUser((u) => ({ ...u, addresses: data.addresses }));
    showToast('Address saved.');
  };

  const removeAddress = async (id) => {
    const { data } = await api.delete(`/auth/addresses/${id}`);
    setUser((u) => ({ ...u, addresses: data.addresses }));
  };

  const doLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="container-hedons py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="care-tag text-stone mb-1">My Account</p>
          <h1 className="font-display text-4xl">{user.name}</h1>
        </div>
        <button onClick={doLogout} className="care-tag">
          Log Out
        </button>
      </div>

      <div className="flex gap-6 care-tag !border-0 !p-0 mb-8 stitch-line pb-4">
        {['orders', 'profile', 'addresses'].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={tab === t ? 'text-rust' : 'text-stone'}>
            {t === 'orders' ? 'Order History' : t === 'profile' ? 'Profile' : 'Addresses'}
          </button>
        ))}
        <Link to="/account/returns" className="text-stone hover:text-rust">Returns &amp; Exchanges</Link>
      </div>

      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <p className="text-stone">No orders yet. <Link to="/shop" className="underline">Start shopping</Link>.</p>
          ) : (
            orders.map((o) => (
              <Link
                key={o._id}
                to={`/account/orders/${o._id}`}
                className="flex justify-between items-center p-4 bg-paper hover:bg-stone/10 transition-colors"
              >
                <div>
                  <p className="font-mono text-sm">{o.orderNumber}</p>
                  <p className="text-xs text-stone">{new Date(o.createdAt).toLocaleDateString()} · {o.items.length} item(s)</p>
                </div>
                <div className="text-right">
                  <p className={`care-tag !text-[10px] ${STATUS_COLORS[o.orderStatus]}`}>{o.orderStatus}</p>
                  <p className="font-mono text-sm mt-1">Rs. {o.total.toLocaleString()}</p>
                </div>
              </Link>
            ))
          )}
        </div>
      )}

      {tab === 'profile' && (
        <div className="max-w-md space-y-10">
          <form onSubmit={saveProfile} className="space-y-4">
            <h2 className="font-display text-xl">Profile Details</h2>
            <input className="input-hedons" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} placeholder="Name" />
            <input className="input-hedons" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="Phone" />
            <button className="btn-secondary">Save Changes</button>
          </form>
          <form onSubmit={changePassword} className="space-y-4">
            <h2 className="font-display text-xl">Change Password</h2>
            <input type="password" required className="input-hedons" value={passwords.currentPassword} onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} placeholder="Current Password" />
            <input type="password" required minLength={6} className="input-hedons" value={passwords.newPassword} onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} placeholder="New Password" />
            <button className="btn-secondary">Update Password</button>
          </form>
        </div>
      )}

      {tab === 'addresses' && (
        <div className="max-w-md space-y-8">
          <div className="space-y-3">
            {(user.addresses || []).map((a) => (
              <div key={a._id} className="bg-paper p-4 flex justify-between items-start">
                <div className="text-sm">
                  <p className="font-semibold">{a.label} {a.isDefault && <span className="care-tag !text-[9px] ml-1">Default</span>}</p>
                  <p className="text-stone">{a.fullName} · {a.phone}</p>
                  <p className="text-stone">{a.addressLine}, {a.city}, {a.province}</p>
                </div>
                <button onClick={() => removeAddress(a._id)} className="text-sale text-xs">Remove</button>
              </div>
            ))}
          </div>
          <form onSubmit={addAddress} className="space-y-3">
            <h2 className="font-display text-xl">Add New Address</h2>
            <input required className="input-hedons" placeholder="Label (e.g. Home, Office)" value={newAddress.label} onChange={(e) => setNewAddress({ ...newAddress, label: e.target.value })} />
            <input required className="input-hedons" placeholder="Full Name" value={newAddress.fullName} onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })} />
            <input required className="input-hedons" placeholder="Phone" value={newAddress.phone} onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })} />
            <input required className="input-hedons" placeholder="Street Address" value={newAddress.addressLine} onChange={(e) => setNewAddress({ ...newAddress, addressLine: e.target.value })} />
            <input required className="input-hedons" placeholder="City" value={newAddress.city} onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })} />
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={newAddress.isDefault} onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })} />
              Set as default
            </label>
            <button className="btn-secondary">Save Address</button>
          </form>
        </div>
      )}
    </div>
  );
};

export default Account;
