import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/ProductCard';
import useSEO from '../utils/useSEO';
import Reveal from '../components/Reveal';

const Home = () => {
  useSEO({
    title: 'Modern Essentials for the Modern Man',
    description: "HEDONS is a men's fashion label for Pakistan — premium essentials, tailored fits, and considered design.",
    canonical: window.location.origin + '/',
  });

  const [newArrivals, setNewArrivals] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [na, bs, cats] = await Promise.all([
          api.get('/products?newArrival=true&limit=4'),
          api.get('/products?sort=best_selling&limit=4'),
          api.get('/categories'),
        ]);
        setNewArrivals(na.data.products);
        setBestSellers(bs.data.products);
        setCategories(cats.data.categories.filter((c) => c.slug !== 'sale'));
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div>
      {/* HERO - entrance animation runs once on mount (hero-in-1..4 classes), not
          scroll-triggered, since it's above the fold and visible immediately. */}
      <section className="relative bg-ink text-ivory overflow-hidden">
        <div className="container-hedons grid md:grid-cols-2 items-center min-h-[80vh] py-20 gap-10">
          <div>
            <p className="care-tag text-rustLight mb-6 hero-in-1">Autumn / Winter Collection</p>
            <h1 className="font-display text-5xl md:text-7xl leading-[0.95] mb-6 hero-in-2">
              Defined by
              <br />
              the way you
              <br />
              <span className="italic text-stone">wear it.</span>
            </h1>
            <p className="text-stone max-w-md mb-8 text-[15px] leading-relaxed hero-in-3">
              Modern essentials for the modern man — considered fits, honest fabrics, and a wardrobe
              built to move with your life, not against it.
            </p>
            <div className="flex flex-wrap gap-4 hero-in-4">
              <Link to="/shop" className="btn-primary !bg-ivory !text-ink hover:!bg-stone">
                Shop Men
              </Link>
              <Link to="/shop?category=new-arrivals" className="btn-secondary !border-ivory !text-ivory hover:!bg-ivory hover:!text-ink">
                Explore New Arrivals
              </Link>
            </div>
          </div>
          <div className="relative aspect-[4/5] hidden md:block overflow-hidden hero-image-in">
            <img
              src="https://picsum.photos/seed/hedons-hero/900/1100"
              alt="HEDONS autumn collection"
              className="w-full h-full object-cover slow-pan"
            />
            <div className="absolute -bottom-4 -left-4 care-tag bg-ivory text-ink">FW26 · Lahore</div>
          </div>
        </div>
      </section>

      {/* SHOP BY CATEGORY */}
      <Reveal as="section" className="container-hedons py-20">
        <div className="flex items-end justify-between mb-8">
          <h2 className="font-display text-3xl">Shop by Category</h2>
          <Link to="/shop" className="care-tag hover:text-rust transition-colors">View All</Link>
        </div>
        <Reveal stagger className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.slice(0, 8).map((c) => (
            <Link key={c._id} to={`/shop?category=${c.slug}`} className="group relative aspect-[3/4] overflow-hidden bg-paper transition-transform duration-300 hover:-translate-y-1">
              <img
                src={c.image}
                alt={c.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
              <span className="absolute bottom-4 left-4 text-ivory font-display text-lg">{c.name}</span>
            </Link>
          ))}
        </Reveal>
      </Reveal>

      {/* NEW ARRIVALS */}
      <Reveal as="section" className="container-hedons py-16">
        <div className="flex items-end justify-between mb-8">
          <h2 className="font-display text-3xl">New Arrivals</h2>
          <Link to="/shop?category=new-arrivals" className="care-tag hover:text-rust transition-colors">View All</Link>
        </div>
        <Reveal stagger className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton aspect-[4/5]" />)
            : newArrivals.map((p) => <ProductCard key={p._id} product={p} />)}
        </Reveal>
      </Reveal>

      {/* BRAND STATEMENT / PROMO BANNER */}
      <Reveal as="section" className="bg-paper py-24 my-16">
        <div className="container-hedons grid md:grid-cols-2 gap-12 items-center">
          <div className="aspect-[4/3] overflow-hidden">
            <img src="https://picsum.photos/seed/hedons-brand/800/600" alt="HEDONS craftsmanship" className="w-full h-full object-cover transition-transform duration-700 hover:scale-105" />
          </div>
          <div>
            <p className="care-tag text-rust mb-5">Our Approach</p>
            <h2 className="font-display text-3xl md:text-4xl leading-tight mb-5">
              Fewer pieces, worn harder — built for Pakistan's climate and pace.
            </h2>
            <p className="text-stone text-[15px] leading-relaxed mb-6">
              We design in small batches with fabrics chosen for how they perform, not just how they photograph.
              Every HEDONS piece is fit-tested for real days — the commute, the ten-hour shift, the evening out.
            </p>
            <Link to="/shop" className="btn-secondary">Shop the Edit</Link>
          </div>
        </div>
      </Reveal>

      {/* BEST SELLERS */}
      <Reveal as="section" className="container-hedons py-16">
        <div className="flex items-end justify-between mb-8">
          <h2 className="font-display text-3xl">Best Sellers</h2>
          <Link to="/shop?bestSeller=true" className="care-tag hover:text-rust transition-colors">View All</Link>
        </div>
        <Reveal stagger className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton aspect-[4/5]" />)
            : bestSellers.map((p) => <ProductCard key={p._id} product={p} />)}
        </Reveal>
      </Reveal>

      {/* SOCIAL SECTION */}
      <Reveal as="section" className="container-hedons py-20">
        <h2 className="font-display text-3xl mb-8 text-center">@hedons.pk</h2>
        <Reveal stagger className="grid grid-cols-3 md:grid-cols-6 gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-square overflow-hidden group">
              <img src={`https://picsum.photos/seed/hedons-social-${i}/400/400`} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
            </div>
          ))}
        </Reveal>
      </Reveal>
    </div>
  );
};

export default Home;
