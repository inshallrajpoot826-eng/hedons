import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const emptyForm = { code: '', discountType: 'percentage', discountValue: '', minOrderAmount: 0, expiryDate: '', usageLimit: 0, isActive: true };

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const { showToast } = useToast();

  const load = () => api.get('/coupons').then(({ data }) => setCoupons(data.coupons));

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', { ...form, discountValue: Number(form.discountValue), minOrderAmount: Number(form.minOrderAmount), usageLimit: Number(form.usageLimit) });
      showToast('Coupon created.');
      setForm(emptyForm);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not create coupon.', 'error');
    }
  };

  const toggleActive = async (c) => {
    await api.put(`/coupons/${c._id}`, { isActive: !c.isActive });
    load();
  };

  const remove = async (id) => {
    if (!confirm('Delete this coupon?')) return;
    await api.delete(`/coupons/${id}`);
    load();
  };

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Coupons</h1>
      <div className="grid md:grid-cols-[1fr_320px] gap-8">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="care-tag !border-0 !p-0 text-stone text-left border-b border-line/20">
                <th className="py-2 pr-4">Code</th>
                <th className="py-2 pr-4">Discount</th>
                <th className="py-2 pr-4">Min Order</th>
                <th className="py-2 pr-4">Expires</th>
                <th className="py-2 pr-4">Used</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4"></th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c._id} className="border-b border-line/10">
                  <td className="py-3 pr-4 font-mono">{c.code}</td>
                  <td className="py-3 pr-4">{c.discountType === 'percentage' ? `${c.discountValue}%` : `Rs. ${c.discountValue}`}</td>
                  <td className="py-3 pr-4 font-mono">Rs. {c.minOrderAmount}</td>
                  <td className="py-3 pr-4">{new Date(c.expiryDate).toLocaleDateString()}</td>
                  <td className="py-3 pr-4">{c.usedCount}{c.usageLimit > 0 ? `/${c.usageLimit}` : ''}</td>
                  <td className="py-3 pr-4">
                    <span className={`care-tag !text-[9px] ${!c.isActive ? 'text-stone' : ''}`}>{c.isActive ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td className="py-3 pr-4 flex gap-3">
                    <button onClick={() => toggleActive(c)} className="underline text-xs">{c.isActive ? 'Deactivate' : 'Activate'}</button>
                    <button onClick={() => remove(c._id)} className="text-sale text-xs">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={submit} className="space-y-3 bg-paper p-5 h-fit">
          <h2 className="font-display text-lg">New Coupon</h2>
          <input required placeholder="CODE" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="input-hedons" />
          <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="input-hedons">
            <option value="percentage">Percentage Off</option>
            <option value="fixed">Fixed Amount Off</option>
          </select>
          <input required type="number" placeholder={form.discountType === 'percentage' ? 'Discount %' : 'Discount Rs.'} value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} className="input-hedons" />
          <input type="number" placeholder="Minimum order amount" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} className="input-hedons" />
          <input required type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="input-hedons" />
          <input type="number" placeholder="Usage limit (0 = unlimited)" value={form.usageLimit} onChange={(e) => setForm({ ...form, usageLimit: e.target.value })} className="input-hedons" />
          <button className="btn-secondary w-full">Create Coupon</button>
        </form>
      </div>
    </div>
  );
};

export default AdminCoupons;
