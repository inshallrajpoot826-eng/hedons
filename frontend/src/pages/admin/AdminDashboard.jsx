import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const StatCard = ({ label, value, accent }) => (
  <div className="bg-paper p-5">
    <p className="care-tag !border-0 !p-0 text-stone mb-2">{label}</p>
    <p className={`font-display text-3xl ${accent ? 'text-sale' : ''}`}>{value}</p>
  </div>
);

const AdminDashboard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/admin/dashboard').then(({ data }) => setData(data));
  }, []);

  if (!data) return <div className="skeleton h-96 w-full" />;

  const maxSale = Math.max(...data.salesOverTime.map((d) => d.sales), 1);

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl">Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total Sales" value={`Rs. ${data.totalSales.toLocaleString()}`} />
        <StatCard label="Today's Sales" value={`Rs. ${data.todaySales.toLocaleString()}`} />
        <StatCard label="This Month" value={`Rs. ${data.monthSales.toLocaleString()}`} />
        <StatCard label="Total Orders" value={data.totalOrders} />
        <StatCard label="Pending Orders" value={data.pendingOrders} />
        <StatCard label="Delivered Orders" value={data.deliveredOrders} />
        <StatCard label="Cancelled Orders" value={data.cancelledOrders} />
        <StatCard label="Total Customers" value={data.totalCustomers} />
        <StatCard label="Total Products" value={data.totalProducts} />
        <StatCard label="Low Stock" value={data.lowStockCount} accent={data.lowStockCount > 0} />
        <StatCard label="Out of Stock" value={data.outOfStockCount} accent={data.outOfStockCount > 0} />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-paper p-5">
          <p className="care-tag !border-0 !p-0 text-stone mb-4">Sales — Last 14 Days</p>
          <div className="flex items-end gap-1.5 h-40">
            {data.salesOverTime.map((d) => (
              <div key={d._id} className="flex-1 flex flex-col items-center gap-1 group relative">
                <div
                  className="w-full bg-ink group-hover:bg-rust transition-colors"
                  style={{ height: `${Math.max(4, (d.sales / maxSale) * 140)}px` }}
                  title={`Rs. ${d.sales.toLocaleString()}`}
                />
              </div>
            ))}
          </div>
          <p className="text-xs text-stone mt-2">Hover bars for daily totals. {data.salesOverTime.length} day(s) with orders.</p>
        </div>

        <div className="bg-paper p-5">
          <p className="care-tag !border-0 !p-0 text-stone mb-4">Best-Selling Products</p>
          <div className="space-y-3">
            {data.bestSellers.map((p) => (
              <div key={p._id} className="flex items-center gap-3">
                <img src={p.images?.[0]} alt="" className="w-10 h-12 object-cover bg-ivory" />
                <div className="flex-1">
                  <p className="text-sm">{p.name}</p>
                  <p className="text-xs text-stone">{p.soldCount} sold</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-paper p-5">
        <p className="care-tag !border-0 !p-0 text-stone mb-4">Sales by Category</p>
        <div className="space-y-2">
          {data.salesByCategory.map((c) => (
            <div key={c._id} className="flex justify-between text-sm border-b border-line/10 pb-2">
              <span>{c._id}</span>
              <span className="font-mono">Rs. {c.total.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
