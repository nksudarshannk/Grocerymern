// src/pages/admin/AdminOrders.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../api/services';
import Spinner from '../../components/common/Spinner';
import { toast } from 'react-toastify';
import { FiSearch, FiEye } from 'react-icons/fi';
import './Admin.css';

const STATUS_STYLES = {
  placed:     { bg:'#eff6ff', color:'#1d4ed8' },
  confirmed:  { bg:'#f0fdf4', color:'#15803d' },
  processing: { bg:'#fefce8', color:'#a16207' },
  shipped:    { bg:'#fff7ed', color:'#c2410c' },
  delivered:  { bg:'#dcfce7', color:'#15803d' },
  cancelled:  { bg:'#fef2f2', color:'#b91c1c' },
};

const AdminOrders = () => {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [status,  setStatus]  = useState('');
  const [page,    setPage]    = useState(1);
  const [total,   setTotal]   = useState(0);
  const LIMIT = 20;

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (status) params.status = status;
      const { data } = await adminAPI.getAllOrders(params);
      setOrders(data.data.orders);
      setTotal(data.data.pagination.total);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  }, [page, status]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  return (
    <div className="admin-page">
      <div className="admin-container">
        <div className="admin-header">
          <div><h1>Orders</h1><p className="admin-subtitle">{total} orders total</p></div>
        </div>
        <div className="admin-toolbar">
          <select className="admin-filter-select" value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}>
            <option value="">All Statuses</option>
            {['placed','confirmed','processing','shipped','delivered','cancelled'].map(s=>(
              <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>
            ))}
          </select>
        </div>
        {loading ? <Spinner /> : (
          <>
            <div className="admin-card" style={{padding:0}}>
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead><tr><th>Order #</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Date</th><th>Action</th></tr></thead>
                  <tbody>
                    {orders.length===0 ? (
                      <tr><td colSpan={8} style={{textAlign:'center',padding:'3rem',color:'var(--color-text-muted)'}}>No orders found</td></tr>
                    ) : orders.map(order=>{
                      const st=STATUS_STYLES[order.orderStatus]||{};
                      return (
                        <tr key={order._id}>
                          <td><Link to={`/admin/orders/${order._id}`} className="table-link">{order.orderNumber}</Link></td>
                          <td><div className="cell-name">{order.user?.name}</div><div className="cell-sub">{order.user?.email}</div></td>
                          <td>{order.items?.length} items</td>
                          <td className="cell-bold">₹{order.pricing.total.toFixed(0)}</td>
                          <td style={{textTransform:'uppercase',fontSize:'0.75rem',fontWeight:700}}>{order.paymentMethod}</td>
                          <td><span className="status-pill" style={{background:st.bg,color:st.color}}>{order.orderStatus}</span></td>
                          <td className="cell-sub">{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                          <td><Link to={`/admin/orders/${order._id}`} className="icon-btn"><FiEye /></Link></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="admin-pagination">
              <span>Showing {Math.min((page-1)*LIMIT+1,total)}–{Math.min(page*LIMIT,total)} of {total}</span>
              <div className="admin-pagination-btns">
                <button className="btn btn-outline btn-sm" disabled={page===1} onClick={()=>setPage(p=>p-1)}>← Prev</button>
                <button className="btn btn-outline btn-sm" disabled={page*LIMIT>=total} onClick={()=>setPage(p=>p+1)}>Next →</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
export default AdminOrders;
