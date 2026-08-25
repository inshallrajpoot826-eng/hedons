import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: '', image: '', sortOrder: 0 });
  const [editingId, setEditingId] = useState(null);
  const { showToast } = useToast();

  const load = () => api.get('/categories?includeInactive=true').then(({ data }) => setCategories(data.categories));

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/categories/${editingId}`, form);
        showToast('Category updated.');
      } else {
        await api.post('/categories', form);
        showToast('Category created.');
      }
      setForm({ name: '', image: '', sortOrder: 0 });
      setEditingId(null);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not save category.', 'error');
    }
  };

  const edit = (c) => {
    setEditingId(c._id);
    setForm({ name: c.name, image: c.image, sortOrder: c.sortOrder });
  };

  const toggleActive = async (c) => {
    await api.put(`/categories/${c._id}`, { isActive: !c.isActive });
    load();
  };

  const remove = async (id) => {
    if (!confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete category.', 'error');
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl mb-6">Categories</h1>
      <div className="grid md:grid-cols-[1fr_320px] gap-8">
        <div className="space-y-2">
          {categories.map((c) => (
            <div key={c._id} className="flex items-center justify-between bg-paper p-3">
              <div className="flex items-center gap-3">
                <img src={c.image} alt="" className="w-10 h-8 object-cover" />
                <span>{c.name}</span>
                {!c.isActive && <span className="care-tag !text-[9px] text-stone">Inactive</span>}
              </div>
              <div className="flex gap-3 text-xs">
                <button onClick={() => edit(c)} className="underline">Edit</button>
                <button onClick={() => toggleActive(c)} className="underline">{c.isActive ? 'Deactivate' : 'Activate'}</button>
                <button onClick={() => remove(c._id)} className="text-sale">Delete</button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3 bg-paper p-5 h-fit">
          <h2 className="font-display text-lg">{editingId ? 'Edit Category' : 'New Category'}</h2>
          <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-hedons" />
          <input placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="input-hedons" />
          <input type="number" placeholder="Sort Order" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} className="input-hedons" />
          <div className="flex gap-2">
            <button className="btn-secondary flex-1">{editingId ? 'Update' : 'Create'}</button>
            {editingId && (
              <button type="button" onClick={() => { setEditingId(null); setForm({ name: '', image: '', sortOrder: 0 }); }} className="care-tag">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminCategories;
