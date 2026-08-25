import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import useSEO from '../utils/useSEO';

const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '30', '32', '34', '36', '38'];
const COLORS = ['Black', 'Charcoal', 'Ivory', 'Stone', 'Olive', 'Navy', 'Rust', 'White'];
const SORT_OPTIONS = [
  ['newest', 'Newest'],
  ['price_low', 'Price: Low to High'],
  ['price_high', 'Price: High to Low'],
  ['best_selling', 'Best Selling'],
  ['featured', 'Featured'],
];

const Shop = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const category = searchParams.get('category') || '';
  const size = searchParams.get('size') || '';
  const color = searchParams.get('color') || '';
  const sort = searchParams.get('sort') || 'newest';
  const search = searchParams.get('search') || '';
  const availability = searchParams.get('availability') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const page = Number(searchParams.get('page') || 1);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete('page');
    setSearchParams(next);
  };

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.categories));
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { category, size, color, sort, search, availability, minPrice, maxPrice, page, limit: 12 };
      Object.keys(params).forEach((k) => !params[k] && delete params[k]);
      const { data } = await api.get('/products', { params });
      setProducts(data.products);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  }, [category, size, color, sort, search, availability, minPrice, maxPrice, page]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const activeCategory = categories.find((c) => c.slug === category);

  useSEO({
    title: activeCategory ? activeCategory.name : search ? `Search: ${search}` : 'Shop',
    description: activeCategory
      ? `Shop ${activeCategory.name} from HEDONS — premium men's essentials for Pakistan.`
      : 'Browse the full HEDONS men\'s fashion collection.',
    canonical: `${window.location.origin}/shop${category ? `?category=${category}` : ''}`,
  });

  return (
    <div className="container-hedons py-10">
      <div className="mb-8">
        <p className="care-tag text-stone mb-2">Shop</p>
        <h1 className="font-display text-4xl">{activeCategory ? activeCategory.name : search ? `Results for "${search}"` : 'All Products'}</h1>
      </div>

      <button className="md:hidden care-tag mb-4" onClick={() => setFiltersOpen((o) => !o)}>
        {filtersOpen ? 'Hide Filters' : 'Show Filters'}
      </button>

      <div className="grid md:grid-cols-[220px_1fr] gap-10">
        <aside className={`${filtersOpen ? 'block' : 'hidden'} md:block space-y-8`}>
          <div>
            <p className="care-tag !border-0 !p-0 text-stone mb-3">Category</p>
            <ul className="space-y-2 text-sm">
              <li>
                <button onClick={() => updateParam('category', '')} className={!category ? 'font-semibold' : 'text-stone'}>
                  All
                </button>
              </li>
              {categories.map((c) => (
                <li key={c._id}>
                  <button
                    onClick={() => updateParam('category', c.slug)}
                    className={category === c.slug ? 'font-semibold' : 'text-stone hover:text-ink'}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="care-tag !border-0 !p-0 text-stone mb-3">Size</p>
            <div className="flex flex-wrap gap-1.5">
              {SIZES.map((s) => (
                <button
                  key={s}
                  onClick={() => updateParam('size', size === s ? '' : s)}
                  className={`care-tag !text-[10px] ${size === s ? 'bg-ink text-ivory' : 'text-ink'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="care-tag !border-0 !p-0 text-stone mb-3">Color</p>
            <div className="flex flex-wrap gap-1.5">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => updateParam('color', color === c ? '' : c)}
                  className={`care-tag !text-[10px] ${color === c ? 'bg-ink text-ivory' : 'text-ink'}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="care-tag !border-0 !p-0 text-stone mb-3">Price (Rs.)</p>
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                defaultValue={minPrice}
                onBlur={(e) => updateParam('minPrice', e.target.value)}
                className="input-hedons !text-xs !py-2"
              />
              <input
                type="number"
                placeholder="Max"
                defaultValue={maxPrice}
                onBlur={(e) => updateParam('maxPrice', e.target.value)}
                className="input-hedons !text-xs !py-2"
              />
            </div>
          </div>

          <div>
            <p className="care-tag !border-0 !p-0 text-stone mb-3">Availability</p>
            <label className="flex items-center gap-2 text-sm mb-1">
              <input
                type="checkbox"
                checked={availability === 'in_stock'}
                onChange={(e) => updateParam('availability', e.target.checked ? 'in_stock' : '')}
              />
              In Stock
            </label>
          </div>

          {(category || size || color || minPrice || maxPrice || availability) && (
            <button onClick={() => setSearchParams({})} className="care-tag text-rust">
              Clear All Filters
            </button>
          )}
        </aside>

        <div>
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm text-stone">{total} products</p>
            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="input-hedons !w-auto !py-2 text-sm"
            >
              {SORT_OPTIONS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="skeleton aspect-[4/5]" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="py-24 text-center">
              <p className="font-display text-2xl mb-2">No products found</p>
              <p className="text-stone text-sm">Try adjusting your filters or search terms.</p>
            </div>
          ) : (
            <div key={`${page}-${sort}-${category}-${size}-${color}`} className="grid grid-cols-2 lg:grid-cols-3 gap-6 reveal-stagger in-view">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}

          {total > 12 && (
            <div className="flex justify-center gap-2 mt-12">
              {Array.from({ length: Math.ceil(total / 12) }).map((_, i) => (
                <button
                  key={i}
                  onClick={() => updateParam('page', String(i + 1))}
                  className={`care-tag !text-xs w-8 h-8 justify-center ${page === i + 1 ? 'bg-ink text-ivory' : ''}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Shop;
