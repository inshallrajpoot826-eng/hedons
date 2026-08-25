import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

const STATUS_STEPS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

const OrderDetail = () => {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [returnForOpen, setReturnForOpen] = useState(null); // orderItemId currently being requested
  const [returnForm, setReturnForm] = useState({ requestedAction: 'Return', reason: '', description: '' });
  const [submittedItems, setSubmittedItems] = useState(new Set());

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then(({ data }) => setOrder(data.order))
      .finally(() => setLoading(false));
  }, [id]);

  const submitReturn = async (itemId) => {
    try {
      await api.post('/returns', {
        orderId: id,
        orderItemId: itemId,
        requestedAction: returnForm.requestedAction,
        reason: returnForm.reason,
        description: returnForm.description,
      });
      showToast('Request submitted.');
      setSubmittedItems((prev) => new Set(prev).add(itemId));
      setReturnForOpen(null);
      setReturnForm({ requestedAction: 'Return', reason: '', description: '' });
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not submit request.', 'error');
    }
  };

  if (loading) return <div className="container-hedons py-16"><div className="skeleton h-64 w-full" /></div>;
  if (!order) return <div className="container-hedons py-24 text-center">Order not found.</div>;

  const currentStepIndex = STATUS_STEPS.indexOf(order.orderStatus);

  return (
    <div className="container-hedons py-10 max-w-3xl">
      <Link to="/account" className="care-tag mb-6 inline-flex">← Back to Orders</Link>
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="font-display text-3xl">{order.orderNumber}</h1>
          <p className="text-stone text-sm mt-1">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
        </div>
        <span className={`care-tag ${order.orderStatus === 'Cancelled' ? '!border-sale text-sale' : ''}`}>{order.orderStatus}</span>
      </div>

      {order.orderStatus !== 'Cancelled' && (
        <div className="flex justify-between mb-12 relative">
          <div className="absolute top-2 left-0 right-0 h-px bg-line/20" />
          {STATUS_STEPS.map((s, i) => (
            <div key={s} className="relative z-10 flex flex-col items-center gap-2 flex-1">
              <div className={`w-4 h-4 rounded-full border-2 ${i <= currentStepIndex ? 'bg-ink border-ink' : 'bg-ivory border-stone'}`} />
              <span className={`care-tag !border-0 !p-0 !text-[9px] ${i <= currentStepIndex ? 'text-ink' : 'text-stone'}`}>{s}</span>
            </div>
          ))}
        </div>
      )}

      <div className="stitch-line divide-y divide-line/10 mb-8">
        {order.items.map((item, i) => (
          <div key={i} className="py-4">
            <div className="flex gap-4">
              <img src={item.image} alt={item.name} className="w-16 h-20 object-cover bg-paper" />
              <div className="flex-1">
                <p className="font-display">{item.name}</p>
                <p className="text-stone text-sm">{item.color} / {item.size} · SKU {item.sku}</p>
                <p className="text-stone text-sm">Qty {item.quantity}</p>
              </div>
              <p className="font-mono text-sm">Rs. {(item.price * item.quantity).toLocaleString()}</p>
            </div>
            {order.orderStatus === 'Delivered' && (
              <div className="mt-2 ml-20">
                {submittedItems.has(item._id) ? (
                  <p className="care-tag !text-[10px] text-rust">Return/exchange request submitted</p>
                ) : returnForOpen === item._id ? (
                  <div className="bg-paper p-3 space-y-2 max-w-sm">
                    <select
                      value={returnForm.requestedAction}
                      onChange={(e) => setReturnForm({ ...returnForm, requestedAction: e.target.value })}
                      className="input-hedons !py-1.5 text-xs"
                    >
                      <option value="Return">Return</option>
                      <option value="Exchange">Exchange</option>
                    </select>
                    <input
                      required
                      placeholder="Reason (e.g. wrong size)"
                      value={returnForm.reason}
                      onChange={(e) => setReturnForm({ ...returnForm, reason: e.target.value })}
                      className="input-hedons !py-1.5 text-xs"
                    />
                    <textarea
                      placeholder="Additional details (optional)"
                      value={returnForm.description}
                      onChange={(e) => setReturnForm({ ...returnForm, description: e.target.value })}
                      className="input-hedons !py-1.5 text-xs h-16"
                    />
                    <div className="flex gap-2">
                      <button onClick={() => submitReturn(item._id)} disabled={!returnForm.reason} className="care-tag !text-[10px]">
                        Submit Request
                      </button>
                      <button onClick={() => setReturnForOpen(null)} className="care-tag !text-[10px] text-stone">
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button onClick={() => setReturnForOpen(item._id)} className="care-tag !text-[10px]">
                    Request Return / Exchange
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-paper p-5">
          <h2 className="font-display text-lg mb-3">Shipping Address</h2>
          <p className="text-sm text-stone leading-relaxed">
            {order.shippingAddress.fullName}<br />
            {order.shippingAddress.addressLine}<br />
            {order.shippingAddress.city}, {order.shippingAddress.province}<br />
            {order.shippingAddress.phone}
          </p>
        </div>
        <div className="bg-paper p-5 space-y-2 text-sm">
          <h2 className="font-display text-lg mb-3">Payment Summary</h2>
          <div className="flex justify-between"><span className="text-stone">Subtotal</span><span className="font-mono">Rs. {order.subtotal.toLocaleString()}</span></div>
          {order.discount > 0 && <div className="flex justify-between text-rust"><span>Discount {order.couponCode && `(${order.couponCode})`}</span><span className="font-mono">− Rs. {order.discount.toLocaleString()}</span></div>}
          <div className="flex justify-between"><span className="text-stone">Shipping</span><span className="font-mono">{order.shippingFee === 0 ? 'Free' : `Rs. ${order.shippingFee.toLocaleString()}`}</span></div>
          <div className="flex justify-between font-display text-lg pt-2 stitch-line !border-ink/20"><span>Total</span><span className="font-mono">Rs. {order.total.toLocaleString()}</span></div>
          <p className="text-xs text-stone pt-2">Payment Method: {order.paymentMethod} · Status: {order.paymentStatus}</p>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
