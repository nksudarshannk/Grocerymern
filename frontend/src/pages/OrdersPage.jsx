// src/pages/OrdersPage.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { orderAPI } from '../api/services';
import Spinner from '../components/common/Spinner';
import { FiPackage, FiChevronRight } from 'react-icons/fi';
import './OrdersPage.css';

const STATUS_STYLES = {
  placed:      { bg: '#eff6ff', color: '#1d4ed8', label: 'Order Placed' },
  confirmed:   { bg: '#f0fdf4', color: '#15803d', label: 'Confirmed' },
  processing:  { bg: '#fefce8', color: '#a16207', label: 'Processing' },
  shipped:     { bg: '#fff7ed', color: '#c2410c', label: 'Shipped' },
  delivered:   { bg: '#f0fdf4', color: '#15803d', label: 'Delivered ✓' },
  cancelled:   { bg: '#fef2f2', color: '#b91c1c', label: 'Cancelled' },
};

const OrdersPage = () => {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [page,    setPage]    = useState(1);
  const [total,   setTotal]   = useState(0);
  const LIMIT = 10;

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await orderAPI.getAll({ page, limit: LIMIT });
        setOrders(data.data.orders);
        setTotal(data.data.pagination.totalItems);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    load();
  }, [page]);

  if (loading) return <Spinner />;

  return (
    <div className="orders-page">
      <div className="container">
        <h1>My Orders</h1>
        <p className="orders-subtitle">{total} order{total !== 1 ? 's' : ''} placed</p>

        {orders.length === 0 ? (
          <div className="orders-empty">
            <FiPackage />
            <h3>No orders yet</h3>
            <p>Your order history will appear here.</p>
            <Link to="/products" className="btn btn-primary">Start Shopping</Link>
          </div>
        ) : (
          <div className="orders-list">
            {orders.map(order => {
              const st = STATUS_STYLES[order.orderStatus] || STATUS_STYLES.placed;
              return (
                <Link key={order._id} to={`/orders/${order._id}`} className="order-card">
                  <div className="order-card-top">
                    <div>
                      <div className="order-number">{order.orderNumber}</div>
                      <div className="order-date">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' })}
                      </div>
                    </div>
                    <span className="order-status-badge" style={{ background: st.bg, color: st.color }}>
                      {st.label}
                    </span>
                  </div>

                  <div className="order-card-items">
                    {order.items.slice(0, 3).map((item, i) => (
                      <span key={i} className="order-item-chip">{item.name} ×{item.quantity}</span>
                    ))}
                    {order.items.length > 3 && (
                      <span className="order-item-chip more">+{order.items.length - 3} more</span>
                    )}
                  </div>

                  <div className="order-card-footer">
                    <div className="order-total">₹{order.pricing.total.toFixed(2)}</div>
                    <div className="order-view">View Details <FiChevronRight /></div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {total > LIMIT && (
          <div className="orders-pagination">
            <button className="btn btn-outline btn-sm" disabled={page===1} onClick={() => setPage(p=>p-1)}>← Prev</button>
            <span>Page {page} of {Math.ceil(total/LIMIT)}</span>
            <button className="btn btn-outline btn-sm" disabled={page>=Math.ceil(total/LIMIT)} onClick={() => setPage(p=>p+1)}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
