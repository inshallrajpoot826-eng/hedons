import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const COLOR_OPTIONS = ['Black', 'Charcoal', 'Ivory', 'Stone', 'Olive', 'Navy', 'Rust', 'White'];
const SIZE_OPTIONS = ['S', 'M', 'L', 'XL', 'XXL', '30', '32', '34', '36', '38'];

const emptyForm = {
  name: '',
  sku: '',
  category: '',
  description: '',
  shortDescription: '',
  price: '',
  salePrice: '',
  onSale: false,
  isFeatured: false,
  isNewArrival: false,
  isBestSeller: false,
  isActive: true,
  lowStockThreshold: 5,
  images: [],
};

const AdminProductForm = () => {
  const { id } = useParams();
  const isEdit = id && id !== 'new';
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [variantStock, setVariantStock] = useState({}); // key: "Color-Size" -> stock
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/categories?includeInactive=true').then(({ data }) => setCategories(data.categories));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    api.get('/products/admin/all').then(({ data }) => {
      const product = data.products.find((p) => p._id === id);
      if (!product) return;
      setForm({
        name: product.name,
        sku: product.sku,
        category: product.category?._id || '',
        description: product.description,
        shortDescription: product.shortDescription,
        price: product.price,
        salePrice: product.salePrice || '',
        onSale: product.onSale,
        isFeatured: product.isFeatured,
        isNewArrival: product.isNewArrival,
        isBestSeller: product.isBestSeller,
        isActive: product.isActive,
        lowStockThreshold: product.lowStockThreshold,
        images: product.images,
      });
      const colors = [...new Set(product.variants.map((v) => v.color))];
      const sizes = [...new Set(product.variants.map((v) => v.size))];
      setSelectedColors(colors);
      setSelectedSizes(sizes);
      const stockMap = {};
      product.variants.forEach((v) => (stockMap[`${v.color}-${v.size}`] = v.stock));
      setVariantStock(stockMap);
    });
  }, [id, isEdit]);

  const toggleColor = (c) => setSelectedColors((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  const toggleSize = (s) => setSelectedSizes((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]));

  const uploadImages = async (e) => {
    const files = e.target.files;
    if (!files.length) return;
    setUploading(true);
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append('images', f));
    try {
      const { data } = await api.post('/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      // Uploaded URLs may be absolute (cloud storage) or relative (local disk fallback) -
      // only prefix the API origin onto relative ones.
      const base = api.defaults.baseURL.replace('/api', '');
      const resolved = data.urls.map((u) => (u.startsWith('http') ? u : base + u));
      setForm((f) => ({ ...f, images: [...f.images, ...resolved] }));
    } catch (err) {
      showToast(err.response?.data?.message || 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (url) => setForm((f) => ({ ...f, images: f.images.filter((i) => i !== url) }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.category) return showToast('Please select a category.', 'error');
    if (selectedColors.length === 0 || selectedSizes.length === 0) {
      return showToast('Select at least one color and one size.', 'error');
    }

    const variants = [];
    selectedColors.forEach((color) => {
      selectedSizes.forEach((size) => {
        variants.push({
          color,
          colorHex: '#333333',
          size,
          stock: Number(variantStock[`${color}-${size}`] || 0),
          sku: `${form.sku || 'SKU'}-${color.slice(0, 3).toUpperCase()}-${size}`,
        });
      });
    });

    const payload = {
      ...form,
      price: Number(form.price),
      salePrice: form.salePrice ? Number(form.salePrice) : null,
      lowStockThreshold: Number(form.lowStockThreshold),
      variants,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
        showToast('Product updated.');
      } else {
        await api.post('/products', payload);
        showToast('Product published — now live on the storefront.');
      }
      navigate('/admin/products');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save product.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl mb-6">{isEdit ? 'Edit Product' : 'Add Product'}</h1>
      <form onSubmit={submit} className="space-y-6">
        <div className="grid sm:grid-cols-2 gap-4">
          <input required placeholder="Product Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-hedons sm:col-span-2" />
          <input required placeholder="SKU (e.g. HDN021)" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="input-hedons" />
          <select required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-hedons">
            <option value="">Select Category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
          <input required type="number" placeholder="Price (Rs.)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-hedons" />
          <input type="number" placeholder="Sale Price (optional)" value={form.salePrice} onChange={(e) => setForm({ ...form, salePrice: e.target.value })} className="input-hedons" />
        </div>

        <textarea required placeholder="Full description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-hedons h-24" />
        <input placeholder="Short description (shown on product card hover)" value={form.shortDescription} onChange={(e) => setForm({ ...form, shortDescription: e.target.value })} className="input-hedons" />

        <div>
          <p className="care-tag !border-0 !p-0 text-stone mb-2">Product Images</p>
          <div className="flex flex-wrap gap-3 mb-3">
            {form.images.map((url) => (
              <div key={url} className="relative w-20 h-24">
                <img src={url} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(url)} className="absolute -top-2 -right-2 bg-sale text-paper w-5 h-5 rounded-full text-xs">×</button>
              </div>
            ))}
          </div>
          <input type="file" multiple accept="image/*" onChange={uploadImages} disabled={uploading} className="text-sm" />
          {uploading && <p className="text-xs text-stone mt-1">Uploading...</p>}
        </div>

        <div>
          <p className="care-tag !border-0 !p-0 text-stone mb-2">Available Colors</p>
          <div className="flex flex-wrap gap-2">
            {COLOR_OPTIONS.map((c) => (
              <button type="button" key={c} onClick={() => toggleColor(c)} className={`care-tag !text-[10px] ${selectedColors.includes(c) ? 'bg-ink text-ivory' : ''}`}>
                {c}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="care-tag !border-0 !p-0 text-stone mb-2">Available Sizes</p>
          <div className="flex flex-wrap gap-2">
            {SIZE_OPTIONS.map((s) => (
              <button type="button" key={s} onClick={() => toggleSize(s)} className={`care-tag !text-[10px] ${selectedSizes.includes(s) ? 'bg-ink text-ivory' : ''}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {selectedColors.length > 0 && selectedSizes.length > 0 && (
          <div>
            <p className="care-tag !border-0 !p-0 text-stone mb-2">Variant Stock</p>
            <div className="overflow-x-auto">
              <table className="text-sm border border-line/20">
                <thead>
                  <tr>
                    <th className="p-2 border border-line/20 bg-paper">Color \ Size</th>
                    {selectedSizes.map((s) => (
                      <th key={s} className="p-2 border border-line/20 bg-paper">{s}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {selectedColors.map((c) => (
                    <tr key={c}>
                      <td className="p-2 border border-line/20 font-medium">{c}</td>
                      {selectedSizes.map((s) => (
                        <td key={s} className="p-1 border border-line/20">
                          <input
                            type="number"
                            min="0"
                            value={variantStock[`${c}-${s}`] ?? ''}
                            onChange={(e) => setVariantStock((prev) => ({ ...prev, [`${c}-${s}`]: e.target.value }))}
                            className="w-16 p-1 text-center outline-none"
                            placeholder="0"
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            ['isFeatured', 'Featured'],
            ['isNewArrival', 'New Arrival'],
            ['isBestSeller', 'Best Seller'],
            ['onSale', 'On Sale'],
            ['isActive', 'Active (visible on store)'],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} />
              {label}
            </label>
          ))}
        </div>

        <div>
          <label className="care-tag !border-0 !p-0 text-stone mb-1 block">Low Stock Threshold</label>
          <input type="number" value={form.lowStockThreshold} onChange={(e) => setForm({ ...form, lowStockThreshold: e.target.value })} className="input-hedons w-40" />
        </div>

        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : isEdit ? 'Update Product' : 'Publish Product'}
          </button>
          <button type="button" onClick={() => navigate('/admin/products')} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default AdminProductForm;
