// src/pages/admin/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../api/services';
import Spinner from '../../components/common/Spinner';
import { FiUsers, FiShoppingBag, FiPackage, FiDollarSign, FiAlertTriangle, FiArrowRight } from 'react-icons/fi';
import './Admin.css';

const STATUS_STYLES = {
  placed:     { bg:'#eff6ff', color:'#1d4ed8' },
  confirmed:  { bg:'#f0fdf4', color:'#15803d' },
  processing: { bg:'#fefce8', color:'#a16207' },
  shipped:    { bg:'#fff7ed', color:'#c2410c' },
  delivered:  { bg:'#f0fdf4', color:'#15803d' },
  cancelled:  { bg:'#fef2f2', color:'#b91c1c' },
};

const AdminDashboard = () => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard()
      .then(r => setData(r.data.data))
      .catch(e => console.error(e))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (!data) return <p>Could not load dashboard.</p>;

  const { stats, recentOrders, lowStockProducts, ordersByStatus, revenueData } = data;

  return (
    <div className="admin-page">
      <div className="admin-container">
        <div className="admin-header">
          <div>
            <h1>Dashboard</h1>
            <p className="admin-subtitle">Welcome back, Admin! Here's what's happening.</p>
          </div>
        </div>

        {/* ── KPI Cards ──────────────────────────────────────────── */}
        <div className="kpi-grid">
          {[
            { icon:<FiUsers />,       label:'Total Users',    value: stats.totalUsers,    color:'#3b82f6', bg:'#eff6ff' },
            { icon:<FiShoppingBag />, label:'Total Products', value: stats.totalProducts, color:'#8b5cf6', bg:'#f5f3ff' },
            { icon:<FiPackage />,     label:'Total Orders',   value: stats.totalOrders,   color:'#f59e0b', bg:'#fffbeb' },
            { icon:<FiDollarSign />,  label:'Total Revenue',  value:`₹${stats.totalRevenue?.toLocaleString('en-IN') || 0}`, color:'#10b981', bg:'#ecfdf5' },
          ].map(kpi => (
            <div key={kpi.label} className="kpi-card">
              <div className="kpi-icon" style={{ background: kpi.bg, color: kpi.color }}>{kpi.icon}</div>
              <div>
                <div className="kpi-value">{kpi.value}</div>
                <div className="kpi-label">{kpi.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="dashboard-grid">
          {/* ── Recent Orders ─────────────────────────────────────── */}
          <div className="admin-card">
            <div className="admin-card-header">
              <h2>Recent Orders</h2>
              <Link to="/admin/orders" className="view-all-link">View All <FiArrowRight /></Link>
            </div>
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr><th>Order #</th><th>Customer</th><th>Total</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {recentOrders.map(order => {
                    const st = STATUS_STYLES[order.orderStatus] || {};
                    return (
                      <tr key={order._id}>
                        <td><Link to={`/admin/orders/${order._id}`} className="table-link">{order.orderNumber}</Link></td>
                        <td>
                          <div className="cell-name">{order.user?.name}</div>
                          <div className="cell-sub">{order.user?.email}</div>
                        </td>
                        <td className="cell-bold">₹{order.pricing.total.toFixed(0)}</td>
                        <td><span className="status-pill" style={{ background:st.bg, color:st.color }}>{order.orderStatus}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Order Status Breakdown ─────────────────────────────── */}
          <div className="admin-card">
            <h2>Orders by Status</h2>
            <div className="status-breakdown">
              {ordersByStatus.map(s => {
                const st = STATUS_STYLES[s._id] || { bg:'var(--color-bg)', color:'var(--color-text-primary)' };
                const pct = stats.totalOrders > 0 ? Math.round((s.count / stats.totalOrders) * 100) : 0;
                return (
                  <div key={s._id} className="status-row">
                    <div className="status-row-label">
                      <span className="status-dot" style={{ background: st.color }} />
                      <span>{s._id}</span>
                    </div>
                    <div className="status-bar-wrapper">
                      <div className="status-bar" style={{ width:`${pct}%`, background: st.color }} />
                    </div>
                    <div className="status-count">{s.count}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ── Low Stock Alert ────────────────────────────────────── */}
          {lowStockProducts.length > 0 && (
            <div className="admin-card alert-card">
              <div className="admin-card-header">
                <h2><FiAlertTriangle className="alert-icon" /> Low Stock Alert</h2>
                <Link to="/admin/products" className="view-all-link">Manage <FiArrowRight /></Link>
              </div>
              <div className="low-stock-list">
                {lowStockProducts.map(p => (
                  <div key={p._id} className="low-stock-item">
                    <div>
                      <div className="cell-name">{p.name}</div>
                      <div className="cell-sub">{p.category}</div>
                    </div>
                    <span className={`stock-badge ${p.stock === 0 ? 'oos' : 'low'}`}>
                      {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Revenue Trend ──────────────────────────────────────── */}
          {revenueData.length > 0 && (
            <div className="admin-card">
              <h2>Revenue – Last 7 Days</h2>
              <div className="revenue-chart">
                {revenueData.map((d, i) => {
                  const maxRev = Math.max(...revenueData.map(r => r.revenue), 1);
                  const height = Math.max(4, (d.revenue / maxRev) * 120);
                  return (
                    <div key={i} className="rev-bar-group" title={`₹${d.revenue} on ${d._id}`}>
                      <div className="rev-val">₹{d.revenue > 999 ? `${(d.revenue/1000).toFixed(1)}k` : d.revenue}</div>
                      <div className="rev-bar" style={{ height: `${height}px` }} />
                      <div className="rev-date">{d._id.slice(5)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
