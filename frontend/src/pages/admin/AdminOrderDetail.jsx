// src/pages/admin/AdminOrderDetail.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { adminAPI } from '../../api/services';
import Spinner from '../../components/common/Spinner';
import { toast } from 'react-toastify';
import './Admin.css';

const STATUSES = ['placed','confirmed','processing','shipped','delivered','cancelled'];
const STATUS_STYLES = {
  placed:{bg:'#eff6ff',color:'#1d4ed8'}, confirmed:{bg:'#f0fdf4',color:'#15803d'},
  processing:{bg:'#fefce8',color:'#a16207'}, shipped:{bg:'#fff7ed',color:'#c2410c'},
  delivered:{bg:'#dcfce7',color:'#15803d'}, cancelled:{bg:'#fef2f2',color:'#b91c1c'},
};

const AdminOrderDetail = () => {
  const { id } = useParams();
  const [order,   setOrder]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [status,  setStatus]  = useState('');
  const [note,    setNote]    = useState('');
  const [updating,setUpdating]= useState(false);

  useEffect(() => {
    adminAPI.getOrderById(id)
      .then(r => { setOrder(r.data.data.order); setStatus(r.data.data.order.orderStatus); })
      .catch(() => toast.error('Order not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleUpdateStatus = async () => {
    setUpdating(true);
    try {
      const { data } = await adminAPI.updateOrderStatus(id, { status, note });
      setOrder(data.data.order);
      toast.success(`Status updated to "${status}"`);
      setNote('');
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setUpdating(false); }
  };

  if (loading) return <Spinner />;
  if (!order) return null;

  const st = STATUS_STYLES[order.orderStatus] || {};

  return (
    <div className="admin-page">
      <div className="admin-container" style={{maxWidth:900}}>
        <div className="admin-header">
          <div>
            <h1>{order.orderNumber}</h1>
            <p className="admin-subtitle">Placed {new Date(order.createdAt).toLocaleString('en-IN')}</p>
          </div>
          <div className="admin-header-actions">
            <span className="status-pill" style={{background:st.bg,color:st.color,padding:'6px 16px',fontSize:'0.875rem'}}>{order.orderStatus}</span>
            <Link to="/admin/orders" className="btn btn-outline btn-sm">← Back</Link>
          </div>
        </div>

        <div style={{display:'grid',gridTemplateColumns:'1fr 340px',gap:'var(--space-5)',alignItems:'start'}}>
          <div>
            {/* Items */}
            <div className="admin-card" style={{marginBottom:'var(--space-4)'}}>
              <h2 style={{fontSize:'0.9375rem',marginBottom:'var(--space-4)'}}>Order Items ({order.items.length})</h2>
              {order.items.map((item,i) => (
                <div key={i} style={{display:'flex',alignItems:'center',gap:'var(--space-3)',padding:'var(--space-3) 0',borderBottom:'1px solid var(--color-border-light)'}}>
                  <img src={item.image||'https://via.placeholder.com/52'} alt={item.name} style={{width:52,height:52,borderRadius:'var(--radius-md)',objectFit:'cover',background:'var(--color-bg)'}} />
                  <div style={{flex:1}}>
                    <div className="cell-name">{item.name}</div>
                    <div className="cell-sub">{item.unit} × {item.quantity}</div>
                  </div>
                  <div className="cell-bold">₹{(item.price*item.quantity).toFixed(0)}</div>
                </div>
              ))}
            </div>

            {/* Update Status */}
            <div className="admin-card">
              <h2 style={{fontSize:'0.9375rem',marginBottom:'var(--space-4)'}}>Update Order Status</h2>
              <div style={{display:'flex',flexDirection:'column',gap:'var(--space-3)'}}>
                <div className="form-group">
                  <label className="form-label">New Status</label>
                  <select className="form-input" value={status} onChange={e=>setStatus(e.target.value)}>
                    {STATUSES.map(s=><option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Note (optional)</label>
                  <input className="form-input" placeholder="e.g. Out for delivery, tracking #XYZ" value={note} onChange={e=>setNote(e.target.value)} />
                </div>
                <button className="btn btn-primary" onClick={handleUpdateStatus} disabled={updating||status===order.orderStatus}>
                  {updating ? 'Updating...' : 'Update Status'}
                </button>
              </div>
            </div>
          </div>

          <div>
            {/* Customer */}
            <div className="admin-card" style={{marginBottom:'var(--space-4)'}}>
              <h2 style={{fontSize:'0.9375rem',marginBottom:'var(--space-4)'}}>Customer</h2>
              <div className="cell-name">{order.user?.name}</div>
              <div className="cell-sub">{order.user?.email}</div>
              <div className="cell-sub">{order.user?.phone}</div>
            </div>

            {/* Pricing */}
            <div className="admin-card" style={{marginBottom:'var(--space-4)'}}>
              <h2 style={{fontSize:'0.9375rem',marginBottom:'var(--space-4)'}}>Pricing</h2>
              <div style={{display:'flex',flexDirection:'column',gap:'var(--space-2)'}}>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.875rem',color:'var(--color-text-secondary)'}}><span>Subtotal</span><span>₹{order.pricing.subtotal.toFixed(2)}</span></div>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.875rem',color:'var(--color-text-secondary)'}}><span>Delivery</span><span>{order.pricing.deliveryFee===0?'FREE':'₹'+order.pricing.deliveryFee}</span></div>
                <div style={{height:1,background:'var(--color-border)'}} />
                <div style={{display:'flex',justifyContent:'space-between',fontSize:'1rem',fontWeight:800,color:'var(--color-text-primary)'}}><span>Total</span><span>₹{order.pricing.total.toFixed(2)}</span></div>
              </div>
            </div>

            {/* Address */}
            <div className="admin-card" style={{marginBottom:'var(--space-4)'}}>
              <h2 style={{fontSize:'0.9375rem',marginBottom:'var(--space-4)'}}>Delivery Address</h2>
              <div style={{fontSize:'0.875rem',color:'var(--color-text-secondary)',lineHeight:1.8}}>
                <div style={{fontWeight:700,color:'var(--color-primary)'}}>{order.deliveryAddress.label}</div>
                <div>{order.deliveryAddress.street}</div>
                <div>{order.deliveryAddress.city}, {order.deliveryAddress.state}</div>
                <div>PIN: {order.deliveryAddress.pincode}</div>
              </div>
            </div>

            {/* Payment */}
            <div className="admin-card">
              <h2 style={{fontSize:'0.9375rem',marginBottom:'var(--space-4)'}}>Payment</h2>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.875rem',marginBottom:'var(--space-2)'}}><span>Method</span><strong style={{textTransform:'uppercase'}}>{order.paymentMethod}</strong></div>
              <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.875rem'}}><span>Status</span><strong style={{color:order.paymentStatus==='paid'?'var(--color-success)':'var(--color-warning)',textTransform:'capitalize'}}>{order.paymentStatus}</strong></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default AdminOrderDetail;
