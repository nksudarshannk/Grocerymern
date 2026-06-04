// src/pages/HomePage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productAPI } from '../api/services';
import ProductCard from '../components/common/ProductCard';
import Spinner from '../components/common/Spinner';
import './HomePage.css';

const CATEGORIES = [
  { key: 'fruits',        label: 'Fruits',         emoji: '🍎' },
  { key: 'vegetables',    label: 'Vegetables',      emoji: '🥦' },
  { key: 'dairy',         label: 'Dairy',           emoji: '🥛' },
  { key: 'snacks',        label: 'Snacks',          emoji: '🍿' },
  { key: 'beverages',     label: 'Beverages',       emoji: '🧃' },
  { key: 'staples',       label: 'Staples',         emoji: '🌾' },
  { key: 'bakery',        label: 'Bakery',          emoji: '🍞' },
  { key: 'organic',       label: 'Organic',         emoji: '🌱' },
  { key: 'frozen',        label: 'Frozen',          emoji: '❄️' },
  { key: 'personal-care', label: 'Personal Care',   emoji: '🧴' },
  { key: 'household',     label: 'Household',       emoji: '🧹' },
  { key: 'meat-seafood',  label: 'Meat & Seafood',  emoji: '🐟' },
];

const HomePage = () => {
  const [featured, setFeatured] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const { data } = await productAPI.getFeatured();
        setFeatured(data.data.products);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadFeatured();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/products?search=${encodeURIComponent(search.trim())}`);
  };

  return (
    <div className="home-page">
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-bg" aria-hidden="true">
          <div className="hero-blob hero-blob-1" />
          <div className="hero-blob hero-blob-2" />
        </div>
        <div className="container hero-content">
          <div className="hero-text">
            <div className="hero-tag">🚀 Delivery in 2–4 hours</div>
            <h1 className="hero-title">
              Fresh Groceries,<br />
              <span className="hero-accent">Delivered Fast</span>
            </h1>
            <p className="hero-subtitle">
              Shop from 500+ fresh products. Fruits, vegetables, dairy and more — delivered to your door while it's still fresh.
            </p>
            <form className="hero-search" onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Search for tomatoes, milk, bread..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">Search</button>
            </form>
            <div className="hero-stats">
              <div className="stat"><strong>500+</strong><span>Products</span></div>
              <div className="stat-divider" />
              <div className="stat"><strong>2–4h</strong><span>Delivery</span></div>
              <div className="stat-divider" />
              <div className="stat"><strong>₹0</strong><span>Delivery on ₹499+</span></div>
            </div>
          </div>
          <div className="hero-image-wrapper">
            <img
              src="https://images.unsplash.com/photo-1610348725531-843dff563e2c?w=600"
              alt="Fresh groceries"
              className="hero-image"
            />
            <div className="hero-badge hero-badge-1">
              <span className="badge-icon">✅</span>
              <div>
                <div className="badge-title">Quality Guaranteed</div>
                <div className="badge-sub">100% fresh or refund</div>
              </div>
            </div>
            <div className="hero-badge hero-badge-2">
              <span className="badge-icon">📦</span>
              <div>
                <div className="badge-title">Free Delivery</div>
                <div className="badge-sub">On orders above ₹499</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories ─────────────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Shop by Category</h2>
            <Link to="/products" className="see-all">View All →</Link>
          </div>
          <div className="categories-grid">
            {CATEGORIES.map(cat => (
              <Link
                key={cat.key}
                to={`/products?category=${cat.key}`}
                className="category-chip"
              >
                <span className="cat-emoji">{cat.emoji}</span>
                <span className="cat-label">{cat.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Products ──────────────────────────────────────── */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <h2>⭐ Featured Products</h2>
            <Link to="/products?featured=true" className="see-all">View All →</Link>
          </div>
          {loading ? (
            <Spinner />
          ) : featured.length === 0 ? (
            <p className="empty-msg">No featured products at the moment.</p>
          ) : (
            <div className="product-grid">
              {featured.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── Value Props ─────────────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <div className="value-props">
            {[
              { icon: '🌿', title: 'Farm Fresh',    desc: 'Sourced directly from farmers and trusted suppliers.' },
              { icon: '⚡', title: 'Fast Delivery', desc: 'Get groceries at your doorstep in 2–4 hours.' },
              { icon: '💰', title: 'Best Prices',   desc: 'Guaranteed lowest prices with daily deals.' },
              { icon: '🔒', title: 'Safe & Secure', desc: 'Contactless delivery with hygienic packaging.' },
            ].map(vp => (
              <div key={vp.title} className="value-card">
                <span className="value-icon">{vp.icon}</span>
                <h3>{vp.title}</h3>
                <p>{vp.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA Banner ────────────────────────────────────────────── */}
      <section className="cta-section">
        <div className="container cta-inner">
          <div>
            <h2>Ready to shop fresh?</h2>
            <p>Join thousands of happy customers who trust FreshMart.</p>
          </div>
          <Link to="/products" className="btn btn-primary btn-lg">
            🛒 Start Shopping
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
