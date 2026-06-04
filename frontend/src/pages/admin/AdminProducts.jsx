// src/pages/admin/AdminProducts.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../api/services';
import Spinner from '../../components/common/Spinner';
import { toast } from 'react-toastify';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiPackage } from 'react-icons/fi';
import './Admin.css';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [search,   setSearch]   = useState('');
  const [category, setCategory] = useState('');
  const [page,     setPage]     = useState(1);
  const [total,    setTotal]    = useState(0);
  const LIMIT = 20;

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (search)   params.search   = search;
      if (category) params.category = category;
      const { data } = await adminAPI.getProducts(params);
      setProducts(data.data.products);
      setTotal(data.data.pagination.total);
    } catch { toast.error('Failed to load products'); }
    finally { setLoading(false); }
  }, [page, search, category]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Remove "${name}" from the store?`)) return;
    try {
      await adminAPI.deleteProduct(id);
      toast.success('Product removed');
      fetchProducts();
    } catch { toast.error('Failed to remove product'); }
  };

  const handleToggleActive = async (product) => {
    try {
      await adminAPI.updateProduct(product._id, { isActive: !product.isActive });
      toast.success(`Product ${product.isActive ? 'hidden' : 'shown'}`);
      fetchProducts();
    } catch { toast.error('Update failed'); }
  };

  return (
    <div className="admin-page">
      <div className="admin-container">
        <div className="admin-header">
          <div>
            <h1>Products</h1>
            <p className="admin-subtitle">{total} products total</p>
          </div>
          <div className="admin-header-actions">
            <Link to="/admin/products/new" className="btn btn-primary">
              <FiPlus /> Add Product
            </Link>
          </div>
        </div>

        {/* Toolbar */}
        <div className="admin-toolbar">
          <div className="admin-search">
            <FiSearch />
            <input
              type="text" placeholder="Search products..."
              value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <select className="admin-filter-select" value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}>
            <option value="">All Categories</option>
            {['fruits','vegetables','dairy','bakery','snacks','beverages','staples','meat-seafood','personal-care','household','frozen','organic'].map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {loading ? <Spinner /> : (
          <>
            <div className="admin-card" style={{padding:0}}>
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.length === 0 ? (
                      <tr><td colSpan={6} style={{textAlign:'center', padding:'3rem', color:'var(--color-text-muted)'}}>
                        <FiPackage style={{fontSize:'2rem', display:'block', margin:'0 auto 0.5rem'}} />
                        No products found
                      </td></tr>
                    ) : products.map(product => (
                      <tr key={product._id}>
                        <td>
                          <div style={{display:'flex', alignItems:'center', gap:'var(--space-3)'}}>
                            <img
                              src={product.images?.[0]?.url || 'https://via.placeholder.com/44'}
                              alt={product.name} className="product-thumb"
                            />
                            <div>
                              <div className="cell-name">{product.name}</div>
                              <div className="cell-sub">{product.unit}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{textTransform:'capitalize'}}>{product.category}</td>
                        <td>
                          <div className="cell-bold">₹{product.price}</div>
                          {product.originalPrice > product.price && (
                            <div className="cell-sub" style={{textDecoration:'line-through'}}>₹{product.originalPrice}</div>
                          )}
                        </td>
                        <td>
                          <span className={`stock-badge ${product.stock === 0 ? 'oos' : product.stock <= 10 ? 'low' : ''}`}
                            style={product.stock > 10 ? {background:'#f0fdf4',color:'#15803d'} : {}}>
                            {product.stock} units
                          </span>
                        </td>
                        <td>
                          <span className="status-pill" style={product.isActive
                            ? {background:'#f0fdf4', color:'#15803d'}
                            : {background:'#f5f5f5', color:'#6b7280'}}>
                            {product.isActive ? 'Active' : 'Hidden'}
                          </span>
                        </td>
                        <td>
                          <div className="action-btns">
                            <Link to={`/admin/products/${product._id}/edit`} className="icon-btn" title="Edit">
                              <FiEdit2 />
                            </Link>
                            <button className="icon-btn danger" onClick={() => handleDelete(product._id, product.name)} title="Delete">
                              <FiTrash2 />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            <div className="admin-pagination">
              <span>Showing {Math.min((page-1)*LIMIT+1, total)}–{Math.min(page*LIMIT, total)} of {total}</span>
              <div className="admin-pagination-btns">
                <button className="btn btn-outline btn-sm" disabled={page===1} onClick={() => setPage(p=>p-1)}>← Prev</button>
                <button className="btn btn-outline btn-sm" disabled={page*LIMIT>=total} onClick={() => setPage(p=>p+1)}>Next →</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminProducts;
