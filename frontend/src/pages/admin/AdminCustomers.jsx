import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const load = () => api.get('/admin/customers').then(({ data }) => setCustomers(data.customers)).finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (c) => {
    const newStatus = c.status === 'blocked' ? 'active' : 'blocked';
    if (newStatus === 'blocked' && !confirm(`Block ${c.name}? They will be unable to log in.`)) return;
    await api.patch(`/admin/customers/${c._id}/status`, { status: newStatus });
    showToast(`${c.name} ${newStatus === 'blocked' ? 'blocked' : 'reactivated'}.`);
    load();
  };

  if (loading) return <div className="skeleton h-96 w-full" />;

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Customers</h1>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="care-tag !border-0 !p-0 text-stone text-left border-b border-line/20">
              <th className="py-2 pr-4">Name</th>
              <th className="py-2 pr-4">Email</th>
              <th className="py-2 pr-4">Phone</th>
              <th className="py-2 pr-4">Orders</th>
              <th className="py-2 pr-4">Total Spent</th>
              <th className="py-2 pr-4">Joined</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4"></th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c._id} className="border-b border-line/10">
                <td className="py-3 pr-4">{c.name}</td>
                <td className="py-3 pr-4">{c.email}</td>
                <td className="py-3 pr-4">{c.phone || '—'}</td>
                <td className="py-3 pr-4">{c.orderCount}</td>
                <td className="py-3 pr-4 font-mono">Rs. {c.totalSpent.toLocaleString()}</td>
                <td className="py-3 pr-4">{new Date(c.createdAt).toLocaleDateString()}</td>
                <td className="py-3 pr-4">
                  <span className={`care-tag !text-[9px] ${c.status === 'blocked' ? 'text-sale' : ''}`}>{c.status}</span>
                </td>
                <td className="py-3 pr-4">
                  <button onClick={() => toggleStatus(c)} className="underline text-xs">
                    {c.status === 'blocked' ? 'Reactivate' : 'Block'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCustomers;
