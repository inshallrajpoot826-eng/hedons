import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [expanded, setExpanded] = useState(null);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    const params = {};
    if (status) params.status = status;
    if (search) params.search = search;
    const { data } = await api.get('/orders/admin/all', { params });
    setOrders(data.orders);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/orders/${id}/status`, { status: newStatus });
      showToast(`Order marked as ${newStatus}.`);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update status.', 'error');
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Orders</h1>

      <div className="flex flex-wrap gap-3 mb-6">
        <form onSubmit={(e) => { e.preventDefault(); load(); }} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search order number" className="input-hedons !w-56" />
          <button className="care-tag">Search</button>
        </form>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-hedons !w-auto">
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="skeleton h-96 w-full" />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div key={o._id} className="bg-paper">
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 cursor-pointer" onClick={() => setExpanded(expanded === o._id ? null : o._id)}>
                <div>
                  <p className="font-mono text-sm">{o.orderNumber}</p>
                  <p className="text-xs text-stone">{o.customer?.name} · {o.customer?.email} · {new Date(o.createdAt).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm">Rs. {o.total.toLocaleString()}</span>
                  <select
                    value={o.orderStatus}
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => updateStatus(o._id, e.target.value)}
                    className="input-hedons !w-auto !py-1.5 text-xs"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
              {expanded === o._id && (
                <div className="border-t border-line/10 p-4 text-sm space-y-3">
                  <div>
                    <p className="care-tag !border-0 !p-0 text-stone mb-1">Items</p>
                    {o.items.map((item, i) => (
                      <p key={i} className="text-stone">
                        {item.name} ({item.color}/{item.size}) × {item.quantity} — Rs. {(item.price * item.quantity).toLocaleString()}
                      </p>
                    ))}
                  </div>
                  <div>
                    <p className="care-tag !border-0 !p-0 text-stone mb-1">Shipping Address</p>
                    <p className="text-stone">
                      {o.shippingAddress.fullName}, {o.shippingAddress.addressLine}, {o.shippingAddress.city}, {o.shippingAddress.province} · {o.shippingAddress.phone}
                    </p>
                  </div>
                  <p className="text-xs text-stone">Payment: {o.paymentMethod} ({o.paymentStatus})</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminOrders;
