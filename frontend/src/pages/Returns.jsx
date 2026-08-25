import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const STATUS_COLORS = {
  Requested: 'text-stone',
  Approved: 'text-rust',
  Rejected: 'text-sale',
  Received: 'text-rust',
  Completed: 'text-ink',
};

const Returns = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/returns').then(({ data }) => setRequests(data.requests)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="container-hedons py-10 max-w-2xl">
      <h1 className="font-display text-4xl mb-8">Returns &amp; Exchanges</h1>
      {loading ? (
        <div className="skeleton h-48 w-full" />
      ) : requests.length === 0 ? (
        <p className="text-stone">
          No requests yet. You can request a return or exchange from a delivered order's detail page.{' '}
          <Link to="/account" className="underline">View your orders</Link>.
        </p>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <div key={r._id} className="bg-paper p-4">
              <p className="text-sm font-semibold">{r.requestedAction} · Order {r.order?.orderNumber}</p>
              <p className="text-xs text-stone mt-1">Reason: {r.reason}</p>
              <p className={`care-tag !text-[10px] mt-2 ${STATUS_COLORS[r.status]}`}>{r.status}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Returns;
