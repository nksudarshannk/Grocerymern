// src/pages/admin/AdminProductForm.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { adminAPI, productAPI } from '../../api/services';
import { toast } from 'react-toastify';
import Spinner from '../../components/common/Spinner';
import './Admin.css';

const CATEGORIES = ['fruits','vegetables','dairy','bakery','meat-seafood','snacks','beverages','staples','personal-care','household','frozen','organic'];

const EMPTY_FORM = {
  name:'', description:'', price:'', originalPrice:'', category:'fruits',
  subCategory:'', brand:'', unit:'', stock:'', lowStockThreshold:'10',
  tags:'', isFeatured:false, isActive:true, deliveryTime:'2-4 hours',
  images:[{ url:'', altText:'', isPrimary:true }],
};

const AdminProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form,    setForm]    = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(isEdit);
  const [saving,  setSaving]  = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    productAPI.getById(id)
      .then(r => {
        const p = r.data.data.product;
        setForm({
          name: p.name, description: p.description,
          price: p.price, originalPrice: p.originalPrice || '',
          category: p.category, subCategory: p.subCategory || '',
          brand: p.brand || '', unit: p.unit, stock: p.stock,
          lowStockThreshold: p.lowStockThreshold || 10,
          tags: p.tags?.join(', ') || '',
          isFeatured: p.isFeatured, isActive: p.isActive,
          deliveryTime: p.deliveryTime || '2-4 hours',
          images: p.images?.length > 0 ? p.images : [{ url:'', altText:'', isPrimary:true }],
        });
      })
      .catch(() => { toast.error('Failed to load product'); navigate('/admin/products'); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleImageChange = (index, field, value) => {
    setForm(p => {
      const imgs = [...p.images];
      imgs[index] = { ...imgs[index], [field]: value };
      return { ...p, images: imgs };
    });
  };

  const addImageRow = () => setForm(p => ({ ...p, images: [...p.images, { url:'', altText:'', isPrimary:false }] }));
  const removeImageRow = i => setForm(p => ({ ...p, images: p.images.filter((_, idx) => idx !== i) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category || !form.unit || form.stock === '') {
      toast.error('Please fill in all required fields'); return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        originalPrice: form.originalPrice ? parseFloat(form.originalPrice) : 0,
        stock: parseInt(form.stock),
        lowStockThreshold: parseInt(form.lowStockThreshold) || 10,
        images: form.images.filter(img => img.url.trim()),
      };
      if (isEdit) {
        await adminAPI.updateProduct(id, payload);
        toast.success('Product updated!');
      } else {
        await adminAPI.createProduct(payload);
        toast.success('Product created!');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally { setSaving(false); }
  };

  if (loading) return <Spinner />;

  return (
    <div className="admin-page">
      <div className="admin-container" style={{maxWidth:860}}>
        <div className="admin-header">
          <div>
            <h1>{isEdit ? 'Edit Product' : 'Add New Product'}</h1>
            <p className="admin-subtitle">{isEdit ? `Editing: ${form.name}` : 'Fill in the details below'}</p>
          </div>
          <button className="btn btn-outline" onClick={() => navigate('/admin/products')}>← Back</button>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Basic Info */}
          <div className="admin-card" style={{marginBottom:'var(--space-4)'}}>
            <h2 style={{fontSize:'0.9375rem', marginBottom:'var(--space-5)'}}>Basic Information</h2>
            <div style={{display:'flex', flexDirection:'column', gap:'var(--space-4)'}}>
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input name="name" value={form.name} onChange={handleChange} className="form-input" placeholder="e.g. Fresh Alphonso Mangoes" required />
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea name="description" value={form.description} onChange={handleChange} className="form-input" rows={3} placeholder="Describe the product..." required />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category *</label>
                  <select name="category" value={form.category} onChange={handleChange} className="form-input">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Sub-Category</label>
                  <input name="subCategory" value={form.subCategory} onChange={handleChange} className="form-input" placeholder="e.g. Tropical Fruits" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Brand</label>
                  <input name="brand" value={form.brand} onChange={handleChange} className="form-input" placeholder="Brand name (optional)" />
                </div>
                <div className="form-group">
                  <label className="form-label">Unit *</label>
                  <input name="unit" value={form.unit} onChange={handleChange} className="form-input" placeholder="e.g. 1 kg, 500g, 6 pcs" required />
                </div>
              </div>
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="admin-card" style={{marginBottom:'var(--space-4)'}}>
            <h2 style={{fontSize:'0.9375rem', marginBottom:'var(--space-5)'}}>Pricing & Inventory</h2>
            <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'var(--space-4)'}}>
              <div className="form-group">
                <label className="form-label">Selling Price (₹) *</label>
                <input type="number" name="price" value={form.price} onChange={handleChange} className="form-input" placeholder="0" min="0" step="0.01" required />
              </div>
              <div className="form-group">
                <label className="form-label">Original Price (₹)</label>
                <input type="number" name="originalPrice" value={form.originalPrice} onChange={handleChange} className="form-input" placeholder="For showing discount" min="0" step="0.01" />
              </div>
              <div className="form-group">
                <label className="form-label">Stock Quantity *</label>
                <input type="number" name="stock" value={form.stock} onChange={handleChange} className="form-input" placeholder="0" min="0" required />
              </div>
              <div className="form-group">
                <label className="form-label">Low Stock Alert At</label>
                <input type="number" name="lowStockThreshold" value={form.lowStockThreshold} onChange={handleChange} className="form-input" placeholder="10" min="0" />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="admin-card" style={{marginBottom:'var(--space-4)'}}>
            <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'var(--space-4)'}}>
              <h2 style={{fontSize:'0.9375rem', margin:0}}>Product Images</h2>
              <button type="button" className="btn btn-outline btn-sm" onClick={addImageRow}>+ Add Image</button>
            </div>
            {form.images.map((img, i) => (
              <div key={i} style={{display:'flex', gap:'var(--space-3)', alignItems:'flex-start', marginBottom:'var(--space-3)'}}>
                <div style={{flex:1}} className="form-group">
                  <label className="form-label">Image URL {i === 0 ? '(Primary)' : ''}</label>
                  <input type="url" value={img.url} onChange={e=>handleImageChange(i,'url',e.target.value)} className="form-input" placeholder="https://..." />
                </div>
                <div style={{flex:1}} className="form-group">
                  <label className="form-label">Alt Text</label>
                  <input value={img.altText} onChange={e=>handleImageChange(i,'altText',e.target.value)} className="form-input" placeholder="Image description" />
                </div>
                {i > 0 && (
                  <button type="button" style={{marginTop:28}} className="icon-btn danger" onClick={() => removeImageRow(i)}>✕</button>
                )}
              </div>
            ))}
            {form.images[0]?.url && (
              <img src={form.images[0].url} alt="Preview" style={{width:120, height:90, objectFit:'cover', borderRadius:'var(--radius-md)', marginTop:'var(--space-2)', border:'1px solid var(--color-border)'}} onError={e=>e.target.style.display='none'} />
            )}
          </div>

          {/* Settings */}
          <div className="admin-card" style={{marginBottom:'var(--space-5)'}}>
            <h2 style={{fontSize:'0.9375rem', marginBottom:'var(--space-4)'}}>Settings & Tags</h2>
            <div style={{display:'flex', flexDirection:'column', gap:'var(--space-4)'}}>
              <div className="form-group">
                <label className="form-label">Tags (comma-separated)</label>
                <input name="tags" value={form.tags} onChange={handleChange} className="form-input" placeholder="organic, bestseller, seasonal" />
              </div>
              <div className="form-group">
                <label className="form-label">Delivery Time</label>
                <input name="deliveryTime" value={form.deliveryTime} onChange={handleChange} className="form-input" placeholder="e.g. 2-4 hours" />
              </div>
              <div style={{display:'flex', gap:'var(--space-6)'}}>
                <label className="toggle-label">
                  <input type="checkbox" name="isFeatured" checked={form.isFeatured} onChange={handleChange} />
                  <span>Featured Product (shown on homepage)</span>
                </label>
                <label className="toggle-label">
                  <input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} />
                  <span>Active (visible in store)</span>
                </label>
              </div>
            </div>
          </div>

          <div style={{display:'flex', gap:'var(--space-3)'}}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
              {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
            </button>
            <button type="button" className="btn btn-outline btn-lg" onClick={() => navigate('/admin/products')}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminProductForm;
