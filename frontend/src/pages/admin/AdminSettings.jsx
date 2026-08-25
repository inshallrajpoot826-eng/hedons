import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const AdminSettings = () => {
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    api.get('/settings').then(({ data }) => setForm(data.settings));
  }, []);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setSocial = (key, value) => setForm((f) => ({ ...f, socialLinks: { ...f.socialLinks, [key]: value } }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/settings', form);
      setForm(data.settings);
      showToast('Settings saved.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!form) return <div className="skeleton h-96 w-full" />;

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl mb-6">Store Settings</h1>
      <p className="text-stone text-sm mb-8">
        These control live storefront behavior — announcement bar, shipping fee, WhatsApp button, and more.
        No code changes needed.
      </p>

      <form onSubmit={submit} className="space-y-8">
        <div className="space-y-3">
          <h2 className="font-display text-lg">General</h2>
          <input className="input-hedons" placeholder="Store Name" value={form.storeName} onChange={(e) => set('storeName', e.target.value)} />
          <input className="input-hedons" placeholder="Store Email" value={form.storeEmail} onChange={(e) => set('storeEmail', e.target.value)} />
          <input className="input-hedons" placeholder="Store Phone" value={form.storePhone} onChange={(e) => set('storePhone', e.target.value)} />
          <div>
            <label className="care-tag !border-0 !p-0 text-stone mb-1 block">WhatsApp Number (digits only, with country code, e.g. 923001234567)</label>
            <input className="input-hedons" placeholder="923001234567" value={form.whatsappNumber} onChange={(e) => set('whatsappNumber', e.target.value.replace(/[^0-9]/g, ''))} />
            <p className="text-xs text-stone mt-1">Leave blank to hide the floating WhatsApp button on the storefront.</p>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-lg">Announcement Bar</h2>
          <input className="input-hedons" value={form.announcementBar} onChange={(e) => set('announcementBar', e.target.value)} />
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-lg">Shipping</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="care-tag !border-0 !p-0 text-stone mb-1 block">Standard Shipping Fee (Rs.)</label>
              <input type="number" min="0" className="input-hedons" value={form.shippingFee} onChange={(e) => set('shippingFee', Number(e.target.value))} />
            </div>
            <div>
              <label className="care-tag !border-0 !p-0 text-stone mb-1 block">Free Shipping Threshold (Rs.)</label>
              <input type="number" min="0" className="input-hedons" value={form.freeShippingThreshold} onChange={(e) => set('freeShippingThreshold', Number(e.target.value))} />
            </div>
          </div>
          <input className="input-hedons" placeholder="Delivery estimate text" value={form.deliveryEstimate} onChange={(e) => set('deliveryEstimate', e.target.value)} />
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-lg">Inventory</h2>
          <div>
            <label className="care-tag !border-0 !p-0 text-stone mb-1 block">Default Low Stock Threshold</label>
            <input type="number" min="0" className="input-hedons w-40" value={form.lowStockThreshold} onChange={(e) => set('lowStockThreshold', Number(e.target.value))} />
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-lg">Return Policy</h2>
          <textarea className="input-hedons h-24" value={form.returnPolicy} onChange={(e) => set('returnPolicy', e.target.value)} />
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-lg">Social Links</h2>
          <input className="input-hedons" placeholder="Instagram URL" value={form.socialLinks?.instagram || ''} onChange={(e) => setSocial('instagram', e.target.value)} />
          <input className="input-hedons" placeholder="Facebook URL" value={form.socialLinks?.facebook || ''} onChange={(e) => setSocial('facebook', e.target.value)} />
          <input className="input-hedons" placeholder="TikTok URL" value={form.socialLinks?.tiktok || ''} onChange={(e) => setSocial('tiktok', e.target.value)} />
        </div>

        <button disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Settings'}</button>
      </form>
    </div>
  );
};

export default AdminSettings;
