import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LINKS = [
  ['/admin', 'Dashboard', true],
  ['/admin/products', 'Products'],
  ['/admin/categories', 'Categories'],
  ['/admin/inventory', 'Inventory'],
  ['/admin/orders', 'Orders'],
  ['/admin/returns', 'Returns & Exchanges'],
  ['/admin/customers', 'Customers'],
  ['/admin/reviews', 'Reviews'],
  ['/admin/coupons', 'Coupons'],
  ['/admin/settings', 'Settings'],
];

const AdminLayout = () => {
  const { user, logout } = useAuth();
  // BUGFIX: the sidebar was a fixed 220px grid column with no mobile handling at all -
  // on a phone it squeezed page content into an unusable sliver. It's now a top drawer
  // below the md breakpoint, matching the storefront's mobile nav pattern.
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = (
    <nav className="flex flex-col gap-1 care-tag !border-0 !p-0 flex-1">
      {LINKS.map(([to, label, exact]) => (
        <NavLink
          key={to}
          to={to}
          end={!!exact}
          onClick={() => setMenuOpen(false)}
          className={({ isActive }) => `px-3 py-2 ${isActive ? 'bg-ivory text-ink' : 'text-stone hover:text-ivory'}`}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen md:grid md:grid-cols-[220px_1fr] bg-ivory">
      <div className="md:hidden flex items-center justify-between bg-ink text-ivory p-4">
        <p className="font-display text-lg tracking-widest2">HEDONS Admin</p>
        <button onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle admin menu">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>
      </div>
      {menuOpen && (
        <div className="md:hidden bg-ink text-ivory p-6">
          {navLinks}
          <button onClick={logout} className="care-tag !border-stone mt-4">Log Out</button>
        </div>
      )}

      <aside className="hidden md:flex bg-ink text-ivory p-6 flex-col">
        <p className="font-display text-xl tracking-widest2 mb-1">HEDONS</p>
        <p className="care-tag !border-0 !p-0 text-stone mb-8">Admin Panel</p>
        {navLinks}
        <div className="pt-4 stitch-line !border-stone/20 text-xs text-stone">
          <p className="mb-2">{user?.name}</p>
          <button onClick={logout} className="care-tag !border-stone">
            Log Out
          </button>
        </div>
      </aside>
      <main className="p-4 md:p-8 overflow-x-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
