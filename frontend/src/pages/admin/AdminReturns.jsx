import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const STATUSES = ['Requested', 'Approved', 'Rejected', 'Received', 'Completed'];

const AdminReturns = () => {
  const [requests, setRequests] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/returns/admin/all', { params: status ? { status } : {} });
    setRequests(data.requests);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/returns/${id}/status`, { status: newStatus });
      showToast(`Request marked as ${newStatus}.`);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not update.', 'error');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-display text-3xl">Returns &amp; Exchanges</h1>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-hedons !w-auto">
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="skeleton h-96 w-full" />
      ) : requests.length === 0 ? (
        <p className="text-stone">No requests yet.</p>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r._id} className="bg-paper p-4 flex flex-wrap justify-between items-start gap-3">
              <div>
                <p className="text-sm font-semibold">{r.requestedAction} · Order {r.order?.orderNumber}</p>
                <p className="text-xs text-stone">{r.customer?.name} · {r.customer?.email} · {r.customer?.phone}</p>
                <p className="text-sm text-stone mt-1">Reason: {r.reason}</p>
                {r.description && <p className="text-xs text-stone mt-1">{r.description}</p>}
              </div>
              <select value={r.status} onChange={(e) => updateStatus(r._id, e.target.value)} className="input-hedons !w-auto !py-1.5 text-xs">
                {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReturns;
