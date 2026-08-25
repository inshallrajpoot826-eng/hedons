import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';

const STATUS_STYLES = {
  'In Stock': '',
  'Low Stock': 'text-rust',
  'Out of Stock': 'text-sale',
};

const AdminInventory = () => {
  const [rows, setRows] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    const { data } = await api.get('/admin/inventory', { params: status ? { status } : {} });
    setRows(data.rows);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const adjust = async (row, change) => {
    try {
      await api.patch(`/products/${row.productId}/stock`, { variantId: row.variantId, change, reason: 'admin_adjustment' });
      showToast(`Stock ${change > 0 ? 'added' : 'removed'} for ${row.productName} (${row.color}/${row.size}).`);
      load();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not adjust stock.', 'error');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-display text-3xl">Inventory</h1>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input-hedons !w-auto">
          <option value="">All</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      {loading ? (
        <div className="skeleton h-96 w-full" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="care-tag !border-0 !p-0 text-stone text-left border-b border-line/20">
                <th className="py-2 pr-4">Product</th>
                <th className="py-2 pr-4">SKU</th>
                <th className="py-2 pr-4">Size</th>
                <th className="py-2 pr-4">Color</th>
                <th className="py-2 pr-4">Stock</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Adjust</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.variantId} className="border-b border-line/10">
                  <td className="py-3 pr-4">{r.productName}</td>
                  <td className="py-3 pr-4 font-mono text-xs">{r.sku}</td>
                  <td className="py-3 pr-4">{r.size}</td>
                  <td className="py-3 pr-4">{r.color}</td>
                  <td className="py-3 pr-4 font-mono">{r.stock}</td>
                  <td className={`py-3 pr-4 ${STATUS_STYLES[r.status]}`}>
                    <span className="care-tag !text-[9px]">{r.status}</span>
                  </td>
                  <td className="py-3 pr-4 flex gap-2">
                    <button onClick={() => adjust(r, 1)} className="care-tag !text-[10px] w-7 h-7 justify-center">+</button>
                    <button onClick={() => adjust(r, -1)} disabled={r.stock === 0} className="care-tag !text-[10px] w-7 h-7 justify-center disabled:opacity-30">−</button>
                    <button
                      onClick={() => {
                        const val = prompt('Set exact stock quantity:', r.stock);
                        if (val !== null && !isNaN(val)) adjust(r, Number(val) - r.stock);
                      }}
                      className="care-tag !text-[10px]"
                    >
                      Set
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminInventory;
