import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';

const CATEGORY_LINKS = [
  ['New Arrivals', 'new-arrivals'],
  ['T-Shirts', 't-shirts'],
  ['Shirts', 'shirts'],
  ['Jeans', 'jeans'],
  ['Hoodies & Sweatshirts', 'hoodies-sweatshirts'],
  ['Jackets & Outerwear', 'jackets-outerwear'],
  ['Sale', 'sale'],
];

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const settings = useSettings();
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const submitSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/shop?search=${encodeURIComponent(search.trim())}`);
      setSearch('');
      setMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-ivory/95 backdrop-blur border-b border-line/20">
      <div className="bg-ink text-ivory py-2 overflow-hidden care-tag !border-0 !text-[10px] !p-0">
        <div className="marquee-track">
          {[0, 1].map((i) => (
            <span key={i} className="flex items-center gap-16 pr-16 shrink-0">
              <span>{settings.announcementBar}</span>
              <span>{settings.announcementBar}</span>
              <span>{settings.announcementBar}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="container-hedons flex items-center justify-between h-16 md:h-20">
        <button className="md:hidden" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle menu">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>

        <Link to="/" className="font-display text-2xl md:text-3xl tracking-widest2 font-medium transition-transform hover:scale-[1.03] inline-block">
          HEDONS
        </Link>

        <nav className="hidden md:flex items-center gap-7 care-tag !border-0 !p-0">
          {CATEGORY_LINKS.map(([label, slug]) => (
            <Link key={slug} to={`/shop?category=${slug}`} className="relative group/nav hover:text-rust transition-colors">
              {label}
              <span className="absolute left-0 -bottom-1 h-px w-0 bg-rust transition-all duration-300 group-hover/nav:w-full" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          <form onSubmit={submitSearch} className="hidden lg:flex items-center border-b border-ink/40 pb-0.5">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="bg-transparent text-sm w-32 focus:w-44 transition-all outline-none placeholder:text-stone"
            />
          </form>
          <Link to={user ? '/account' : '/login'} aria-label="Account">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6" />
            </svg>
          </Link>
          <Link to="/wishlist" aria-label="Wishlist">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 21s-7.5-4.6-10-9.3C.5 8 2.2 4.5 5.7 4c2.1-.3 4 .8 6.3 3 2.3-2.2 4.2-3.3 6.3-3 3.5.5 5.2 4 3.7 7.7C19.5 16.4 12 21 12 21z" />
            </svg>
          </Link>
          <Link to="/cart" className="relative" aria-label="Cart">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="transition-transform hover:scale-110">
              <path d="M6 8h12l-1 12H7L6 8z" />
              <path d="M9 8V6a3 3 0 016 0v2" />
            </svg>
            {itemCount > 0 && (
              <span key={itemCount} className="absolute -top-2 -right-2 bg-rust text-ivory text-[10px] w-4 h-4 rounded-full flex items-center justify-center animate-[hero-in_0.3s_ease-out]">
                {itemCount}
              </span>
            )}
          </Link>
          {isAdmin && (
            <Link to="/admin" className="care-tag hidden md:inline-flex">
              Admin
            </Link>
          )}
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-line/20 bg-ivory">
          <form onSubmit={submitSearch} className="px-5 py-3 border-b border-line/10">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products"
              className="input-hedons"
            />
          </form>
          <nav className="flex flex-col care-tag !border-0">
            {CATEGORY_LINKS.map(([label, slug]) => (
              <Link
                key={slug}
                to={`/shop?category=${slug}`}
                onClick={() => setMenuOpen(false)}
                className="px-5 py-3 border-b border-line/10"
              >
                {label}
              </Link>
            ))}
            {user ? (
              <button onClick={logout} className="px-5 py-3 text-left">
                Log Out
              </button>
            ) : (
              <Link to="/login" onClick={() => setMenuOpen(false)} className="px-5 py-3">
                Log In
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
