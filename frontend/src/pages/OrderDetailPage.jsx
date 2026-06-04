// src/pages/OrderDetailPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { orderAPI } from '../api/services';
import Spinner from '../components/common/Spinner';
import { toast } from 'react-toastify';
import { FiMapPin, FiCreditCard, FiPackage } from 'react-icons/fi';
import './OrderDetailPage.css';

const STATUS_STEPS = ['placed', 'confirmed', 'processing', 'shipped', 'delivered'];
const STATUS_STYLES = {
  placed:     { bg:'#eff6ff', color:'#1d4ed8', label:'Order Placed' },
  confirmed:  { bg:'#f0fdf4', color:'#15803d', label:'Confirmed' },
  processing: { bg:'#fefce8', color:'#a16207', label:'Processing' },
  shipped:    { bg:'#fff7ed', color:'#c2410c', label:'Shipped' },
  delivered:  { bg:'#f0fdf4', color:'#15803d', label:'Delivered ✓' },
  cancelled:  { bg:'#fef2f2', color:'#b91c1c', label:'Cancelled' },
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const isNewOrder = location.state?.newOrder;

  const [order,    setOrder]    = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (isNewOrder) toast.success('🎉 Your order has been placed!');
    const load = async () => {
      try {
        const { data } = await orderAPI.getById(id);
        setOrder(data.data.order);
      } catch { toast.error('Order not found'); }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    setCancelling(true);
    try {
      const { data } = await orderAPI.cancel(id, { reason: 'Cancelled by customer' });
      setOrder(data.data.order);
      toast.success('Order cancelled');
    } catch (err) { toast.error(err.response?.data?.message || 'Could not cancel order'); }
    finally { setCancelling(false); }
  };

  if (loading) return <Spinner />;
  if (!order) return null;

  const st = STATUS_STYLES[order.orderStatus] || STATUS_STYLES.placed;
  const stepIndex = STATUS_STEPS.indexOf(order.orderStatus);
  const isCancelled = order.orderStatus === 'cancelled';
  const canCancel = ['placed', 'confirmed'].includes(order.orderStatus);

  return (
    <div className="order-detail-page">
      <div className="container">
        <div className="od-breadcrumb">
          <Link to="/orders">← My Orders</Link>
        </div>

        {/* Header */}
        <div className="od-header">
          <div>
            <h1>{order.orderNumber}</h1>
            <p className="od-date">Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle:'long' })}</p>
          </div>
          <div className="od-header-actions">
            <span className="od-status-badge" style={{ background:st.bg, color:st.color }}>{st.label}</span>
            {canCancel && (
              <button className="btn btn-danger btn-sm" onClick={handleCancel} disabled={cancelling}>
                {cancelling ? 'Cancelling...' : 'Cancel Order'}
              </button>
            )}
          </div>
        </div>

        {/* Progress tracker */}
        {!isCancelled && (
          <div className="od-progress">
            {STATUS_STEPS.map((step, i) => (
              <React.Fragment key={step}>
                <div className={`progress-step ${i <= stepIndex ? 'done' : ''} ${i === stepIndex ? 'current' : ''}`}>
                  <div className="progress-dot">
                    {i < stepIndex ? '✓' : i + 1}
                  </div>
                  <span>{STATUS_STYLES[step]?.label || step}</span>
                </div>
                {i < STATUS_STEPS.length - 1 && (
                  <div className={`progress-line ${i < stepIndex ? 'done' : ''}`} />
                )}
              </React.Fragment>
            ))}
          </div>
        )}

        {isCancelled && (
          <div className="cancelled-banner">
            ❌ This order was cancelled.{order.cancelReason ? ` Reason: ${order.cancelReason}` : ''}
          </div>
        )}

        <div className="od-layout">
          {/* Items */}
          <div className="od-main">
            <div className="od-section">
              <h2><FiPackage /> Order Items ({order.items.length})</h2>
              <div className="od-items">
                {order.items.map((item, i) => (
                  <div key={i} className="od-item">
                    <img src={item.image || 'https://via.placeholder.com/64'} alt={item.name} className="od-item-img" />
                    <div className="od-item-info">
                      <div className="od-item-name">{item.name}</div>
                      <div className="od-item-unit">{item.unit}</div>
                    </div>
                    <div className="od-item-right">
                      <div className="od-item-qty">×{item.quantity}</div>
                      <div className="od-item-price">₹{(item.price * item.quantity).toFixed(0)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Status History */}
            {order.statusHistory?.length > 0 && (
              <div className="od-section">
                <h2>Order Timeline</h2>
                <div className="od-timeline">
                  {[...order.statusHistory].reverse().map((h, i) => (
                    <div key={i} className="timeline-item">
                      <div className="timeline-dot" />
                      <div>
                        <div className="timeline-status">{STATUS_STYLES[h.status]?.label || h.status}</div>
                        {h.note && <div className="timeline-note">{h.note}</div>}
                        <div className="timeline-time">{new Date(h.timestamp).toLocaleString('en-IN')}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="od-sidebar">
            {/* Pricing */}
            <div className="od-section">
              <h2>Payment Summary</h2>
              <div className="od-pricing">
                <div className="od-price-row"><span>Subtotal</span><span>₹{order.pricing.subtotal.toFixed(2)}</span></div>
                <div className="od-price-row">
                  <span>Delivery</span>
                  {order.pricing.deliveryFee === 0
                    ? <span style={{color:'var(--color-success)',fontWeight:700}}>FREE</span>
                    : <span>₹{order.pricing.deliveryFee}</span>
                  }
                </div>
                {order.pricing.couponDiscount > 0 && (
                  <div className="od-price-row"><span>Coupon Discount</span><span style={{color:'var(--color-success)'}}>-₹{order.pricing.couponDiscount}</span></div>
                )}
                <div className="od-price-divider" />
                <div className="od-price-row od-price-total"><span>Total</span><span>₹{order.pricing.total.toFixed(2)}</span></div>
              </div>
            </div>

            {/* Payment */}
            <div className="od-section">
              <h2><FiCreditCard /> Payment</h2>
              <div className="od-info-row">
                <span>Method:</span>
                <strong style={{textTransform:'uppercase'}}>{order.paymentMethod}</strong>
              </div>
              <div className="od-info-row">
                <span>Status:</span>
                <strong style={{color: order.paymentStatus==='paid' ? 'var(--color-success)' : 'var(--color-warning)', textTransform:'capitalize'}}>
                  {order.paymentStatus}
                </strong>
              </div>
            </div>

            {/* Address */}
            <div className="od-section">
              <h2><FiMapPin /> Delivery Address</h2>
              <div className="od-address">
                <div className="od-addr-label">{order.deliveryAddress.label}</div>
                <div>{order.deliveryAddress.street}</div>
                <div>{order.deliveryAddress.city}, {order.deliveryAddress.state}</div>
                <div>PIN: {order.deliveryAddress.pincode}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
