import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/products/admin/all', { params: search ? { search } : {} });
    setProducts(data.products);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    load();
  };

  const remove = async (id) => {
    if (!confirm('Delete this product permanently? This cannot be undone.')) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts((p) => p.filter((prod) => prod._id !== id));
      showToast('Product deleted.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not delete product.', 'error');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-display text-3xl">Products</h1>
        <Link to="/admin/products/new" className="btn-primary">+ Add Product</Link>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 mb-6 max-w-sm">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name, SKU, category" className="input-hedons" />
        <button className="care-tag shrink-0">Search</button>
      </form>

      {loading ? (
        <div className="skeleton h-96 w-full" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="care-tag !border-0 !p-0 text-stone text-left border-b border-line/20">
                <th className="py-2 pr-4">Product</th>
                <th className="py-2 pr-4">SKU</th>
                <th className="py-2 pr-4">Category</th>
                <th className="py-2 pr-4">Price</th>
                <th className="py-2 pr-4">Stock</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4"></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => {
                const stock = p.variants.reduce((s, v) => s + v.stock, 0);
                return (
                  <tr key={p._id} className="border-b border-line/10">
                    <td className="py-3 pr-4 flex items-center gap-3">
                      <img src={p.images?.[0]} alt="" className="w-10 h-12 object-cover bg-paper" />
                      {p.name}
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs">{p.sku}</td>
                    <td className="py-3 pr-4">{p.category?.name}</td>
                    <td className="py-3 pr-4 font-mono">Rs. {(p.salePrice || p.price).toLocaleString()}</td>
                    <td className="py-3 pr-4">
                      <span className={stock === 0 ? 'text-sale' : stock <= p.lowStockThreshold ? 'text-rust' : ''}>{stock}</span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className={`care-tag !text-[9px] ${p.isActive ? '' : 'text-stone'}`}>{p.isActive ? 'Active' : 'Inactive'}</span>
                    </td>
                    <td className="py-3 pr-4 flex gap-3">
                      <Link to={`/admin/products/${p._id}`} className="underline text-xs">Edit</Link>
                      <button onClick={() => remove(p._id)} className="text-sale text-xs">Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
