// src/pages/ProductsPage.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productAPI } from '../api/services';
import ProductCard from '../components/common/ProductCard';
import Spinner from '../components/common/Spinner';
import { FiSearch, FiFilter, FiX, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import './ProductsPage.css';

const CATEGORIES = [
  { key: '',               label: 'All Categories' },
  { key: 'fruits',         label: '🍎 Fruits' },
  { key: 'vegetables',     label: '🥦 Vegetables' },
  { key: 'dairy',          label: '🥛 Dairy' },
  { key: 'bakery',         label: '🍞 Bakery' },
  { key: 'snacks',         label: '🍿 Snacks' },
  { key: 'beverages',      label: '🧃 Beverages' },
  { key: 'staples',        label: '🌾 Staples' },
  { key: 'meat-seafood',   label: '🐟 Meat & Seafood' },
  { key: 'personal-care',  label: '🧴 Personal Care' },
  { key: 'household',      label: '🧹 Household' },
  { key: 'frozen',         label: '❄️ Frozen' },
  { key: 'organic',        label: '🌱 Organic' },
];

const SORT_OPTIONS = [
  { value: 'newest',     label: 'Newest First' },
  { value: 'price-asc',  label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating',     label: 'Top Rated' },
  { value: 'name',       label: 'A–Z' },
];

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // State
  const [products,    setProducts]    = useState([]);
  const [pagination,  setPagination]  = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Filters (sync with URL)
  const [search,    setSearch]    = useState(searchParams.get('search')   || '');
  const [category,  setCategory]  = useState(searchParams.get('category') || '');
  const [sort,      setSort]      = useState(searchParams.get('sort')     || 'newest');
  const [minPrice,  setMinPrice]  = useState(searchParams.get('minPrice') || '');
  const [maxPrice,  setMaxPrice]  = useState(searchParams.get('maxPrice') || '');
  const [inStock,   setInStock]   = useState(searchParams.get('inStock')  === 'true');
  const [page,      setPage]      = useState(parseInt(searchParams.get('page') || '1'));
  const [searchInput, setSearchInput] = useState(search);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, sort };
      if (search)   params.search   = search;
      if (category) params.category = category;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;
      if (inStock)  params.inStock  = 'true';

      const { data } = await productAPI.getAll(params);
      setProducts(data.data.products);
      setPagination(data.data.pagination);

      // Sync URL
      const newParams = {};
      if (search)   newParams.search   = search;
      if (category) newParams.category = category;
      if (sort !== 'newest') newParams.sort = sort;
      if (minPrice) newParams.minPrice  = minPrice;
      if (maxPrice) newParams.maxPrice  = maxPrice;
      if (inStock)  newParams.inStock   = 'true';
      if (page > 1) newParams.page      = page;
      setSearchParams(newParams);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, category, sort, minPrice, maxPrice, inStock, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // Reset page on filter change
  useEffect(() => { setPage(1); }, [search, category, sort, minPrice, maxPrice, inStock]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setSearch(''); setSearchInput('');
    setCategory(''); setSort('newest');
    setMinPrice(''); setMaxPrice('');
    setInStock(false); setPage(1);
  };

  const hasActiveFilters = search || category || minPrice || maxPrice || inStock;

  return (
    <div className="products-page">
      {/* ── Page Header ──────────────────────────────────────────── */}
      <div className="products-header">
        <div className="container products-header-inner">
          <div>
            <h1>
              {category
                ? CATEGORIES.find(c => c.key === category)?.label || category
                : search ? `Results for "${search}"` : 'All Products'}
            </h1>
            {pagination && (
              <p className="results-count">{pagination.totalItems} products found</p>
            )}
          </div>

          {/* Sort & Filter toggle */}
          <div className="header-controls">
            <select
              className="sort-select"
              value={sort}
              onChange={e => setSort(e.target.value)}
            >
              {SORT_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <button className="filter-toggle-btn" onClick={() => setSidebarOpen(p => !p)}>
              <FiFilter /> Filters
              {hasActiveFilters && <span className="filter-dot" />}
            </button>
          </div>
        </div>
      </div>

      <div className="container products-body">
        {/* ── Sidebar ──────────────────────────────────────────────── */}
        <aside className={`filters-sidebar ${sidebarOpen ? 'open' : ''}`}>
          <div className="sidebar-header">
            <h3>Filters</h3>
            <div className="sidebar-actions">
              {hasActiveFilters && (
                <button className="clear-btn" onClick={clearFilters}>Clear All</button>
              )}
              <button className="close-sidebar" onClick={() => setSidebarOpen(false)}><FiX /></button>
            </div>
          </div>

          {/* Search */}
          <div className="filter-section">
            <label className="filter-label">Search</label>
            <form onSubmit={handleSearch} className="filter-search">
              <input
                type="text"
                placeholder="Search products..."
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                className="form-input"
              />
              <button type="submit" className="btn btn-primary btn-sm"><FiSearch /></button>
            </form>
          </div>

          {/* Category */}
          <div className="filter-section">
            <label className="filter-label">Category</label>
            <div className="category-list">
              {CATEGORIES.map(cat => (
                <button
                  key={cat.key}
                  className={`cat-filter-btn ${category === cat.key ? 'active' : ''}`}
                  onClick={() => setCategory(cat.key)}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Price Range */}
          <div className="filter-section">
            <label className="filter-label">Price Range (₹)</label>
            <div className="price-inputs">
              <input
                type="number" placeholder="Min" min="0"
                value={minPrice} onChange={e => setMinPrice(e.target.value)}
                className="form-input"
              />
              <span>–</span>
              <input
                type="number" placeholder="Max" min="0"
                value={maxPrice} onChange={e => setMaxPrice(e.target.value)}
                className="form-input"
              />
            </div>
          </div>

          {/* In Stock */}
          <div className="filter-section">
            <label className="toggle-label">
              <input
                type="checkbox"
                checked={inStock}
                onChange={e => setInStock(e.target.checked)}
              />
              <span>In Stock Only</span>
            </label>
          </div>
        </aside>

        {/* Sidebar overlay (mobile) */}
        {sidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />}

        {/* ── Products Grid ─────────────────────────────────────────── */}
        <main className="products-main">
          {loading ? (
            <Spinner />
          ) : products.length === 0 ? (
            <div className="no-products">
              <span>🔍</span>
              <h3>No products found</h3>
              <p>Try adjusting your filters or search term.</p>
              <button className="btn btn-outline" onClick={clearFilters}>Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="product-grid">
                {products.map(p => <ProductCard key={p._id} product={p} />)}
              </div>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="pagination">
                  <button
                    className="page-btn"
                    disabled={!pagination.hasPrevPage}
                    onClick={() => setPage(p => p - 1)}
                  >
                    <FiChevronLeft /> Prev
                  </button>
                  <div className="page-numbers">
                    {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                      .filter(p => p === 1 || p === pagination.totalPages ||
                        Math.abs(p - pagination.currentPage) <= 1)
                      .reduce((acc, p, i, arr) => {
                        if (i > 0 && arr[i-1] !== p - 1) acc.push('...');
                        acc.push(p);
                        return acc;
                      }, [])
                      .map((p, i) => p === '...' ? (
                        <span key={`dots-${i}`} className="page-dots">…</span>
                      ) : (
                        <button
                          key={p}
                          className={`page-num ${p === pagination.currentPage ? 'active' : ''}`}
                          onClick={() => setPage(p)}
                        >
                          {p}
                        </button>
                      ))
                    }
                  </div>
                  <button
                    className="page-btn"
                    disabled={!pagination.hasNextPage}
                    onClick={() => setPage(p => p + 1)}
                  >
                    Next <FiChevronRight />
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProductsPage;
