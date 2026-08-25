import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const load = () => api.get('/reviews/admin/all').then(({ data }) => setReviews(data.reviews)).finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const toggleHide = async (id) => {
    await api.patch(`/reviews/${id}/hide`);
    load();
  };

  const remove = async (id) => {
    if (!confirm('Delete this review permanently?')) return;
    await api.delete(`/reviews/${id}`);
    showToast('Review deleted.');
    load();
  };

  if (loading) return <div className="skeleton h-96 w-full" />;

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Reviews</h1>
      {reviews.length === 0 ? (
        <p className="text-stone">No reviews yet.</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r._id} className="bg-paper p-4">
              <div className="flex justify-between items-start mb-1">
                <div>
                  <p className="text-sm font-semibold">{r.product?.name}</p>
                  <p className="text-xs text-stone">{r.customer?.name} · {r.customer?.email} · {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</p>
                </div>
                <div className="flex gap-3 text-xs shrink-0">
                  <button onClick={() => toggleHide(r._id)} className="underline">{r.isHidden ? 'Unhide' : 'Hide'}</button>
                  <button onClick={() => remove(r._id)} className="text-sale">Delete</button>
                </div>
              </div>
              <p className="text-sm text-stone">{r.text}</p>
              {r.isHidden && <span className="care-tag !text-[9px] mt-2 text-stone">Hidden from storefront</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReviews;
