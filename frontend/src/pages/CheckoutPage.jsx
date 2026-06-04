// src/pages/CheckoutPage.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI } from '../api/services';
import { toast } from 'react-toastify';
import { FiMapPin, FiCreditCard, FiCheck } from 'react-icons/fi';
import './CheckoutPage.css';

const PAYMENT_METHODS = [
  { key: 'cod',        label: 'Cash on Delivery', icon: '💵' },
  { key: 'upi',        label: 'UPI / GPay / PhonePe', icon: '📱' },
  { key: 'card',       label: 'Credit / Debit Card', icon: '💳' },
  { key: 'netbanking', label: 'Net Banking', icon: '🏦' },
  { key: 'wallet',     label: 'Paytm / Amazon Pay', icon: '👛' },
];

const CheckoutPage = () => {
  const { user } = useAuth();
  const { cartItems, cartSubtotal, cartTotal, deliveryFee, clearCart } = useCart();
  const navigate = useNavigate();

  const defaultAddr = user?.addresses?.find(a => a.isDefault) || user?.addresses?.[0];

  const [useExisting, setUseExisting] = useState(!!defaultAddr);
  const [selectedAddr, setSelectedAddr] = useState(defaultAddr?._id || '');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [notes, setNotes]   = useState('');
  const [loading, setLoading] = useState(false);

  // New address form
  const [form, setForm] = useState({
    label: 'Home', street: '', city: '', state: '', pincode: '',
  });
  const handleFormChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const getDeliveryAddress = () => {
    if (useExisting && selectedAddr) {
      const addr = user.addresses.find(a => a._id === selectedAddr);
      if (addr) return { label: addr.label, street: addr.street, city: addr.city, state: addr.state, pincode: addr.pincode };
    }
    return form;
  };

  const validate = () => {
    const addr = getDeliveryAddress();
    if (!addr.street.trim() || !addr.city.trim() || !addr.state.trim() || !addr.pincode.trim()) {
      toast.error('Please fill in all address fields');
      return false;
    }
    if (!/^\d{6}$/.test(addr.pincode)) {
      toast.error('Pincode must be 6 digits');
      return false;
    }
    return true;
  };

  const handlePlaceOrder = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const { data } = await orderAPI.place({
        deliveryAddress: getDeliveryAddress(),
        paymentMethod,
        notes,
      });
      await clearCart();
      toast.success('Order placed successfully! 🎉');
      navigate(`/orders/${data.data.order._id}`, { state: { newOrder: true } });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not place order');
    } finally {
      setLoading(false);
    }
  };

  if (cartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="checkout-page">
      <div className="container">
        <h1 className="checkout-title">Checkout</h1>

        {/* Step indicator */}
        <div className="steps">
          <div className="step active"><div className="step-circle">1</div><span>Address</span></div>
          <div className="step-line" />
          <div className="step active"><div className="step-circle">2</div><span>Payment</span></div>
          <div className="step-line" />
          <div className="step"><div className="step-circle">3</div><span>Confirm</span></div>
        </div>

        <div className="checkout-layout">
          <div className="checkout-left">

            {/* ── Delivery Address ─────────────────────────────── */}
            <div className="checkout-section">
              <h2><FiMapPin /> Delivery Address</h2>

              {user?.addresses?.length > 0 && (
                <div className="addr-toggle">
                  <button
                    className={`toggle-btn ${useExisting ? 'active' : ''}`}
                    onClick={() => setUseExisting(true)}
                  >Use saved address</button>
                  <button
                    className={`toggle-btn ${!useExisting ? 'active' : ''}`}
                    onClick={() => setUseExisting(false)}
                  >New address</button>
                </div>
              )}

              {useExisting && user?.addresses?.length > 0 ? (
                <div className="saved-addresses">
                  {user.addresses.map(addr => (
                    <label key={addr._id} className={`addr-card ${selectedAddr === addr._id ? 'selected' : ''}`}>
                      <input
                        type="radio"
                        name="address"
                        value={addr._id}
                        checked={selectedAddr === addr._id}
                        onChange={() => setSelectedAddr(addr._id)}
                      />
                      <div className="addr-card-content">
                        <div className="addr-label">{addr.label}</div>
                        <div className="addr-text">{addr.street}, {addr.city}, {addr.state} – {addr.pincode}</div>
                      </div>
                      {selectedAddr === addr._id && <FiCheck className="addr-check" />}
                    </label>
                  ))}
                </div>
              ) : (
                <div className="addr-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Label</label>
                      <select name="label" value={form.label} onChange={handleFormChange} className="form-input">
                        <option>Home</option>
                        <option>Office</option>
                        <option>Other</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Pincode *</label>
                      <input name="pincode" value={form.pincode} onChange={handleFormChange} className="form-input" placeholder="6-digit pincode" maxLength={6} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Street Address *</label>
                    <input name="street" value={form.street} onChange={handleFormChange} className="form-input" placeholder="House/Flat no, Street, Landmark" />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">City *</label>
                      <input name="city" value={form.city} onChange={handleFormChange} className="form-input" placeholder="City" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">State *</label>
                      <input name="state" value={form.state} onChange={handleFormChange} className="form-input" placeholder="State" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* ── Payment Method ───────────────────────────────── */}
            <div className="checkout-section">
              <h2><FiCreditCard /> Payment Method</h2>
              <div className="payment-options">
                {PAYMENT_METHODS.map(pm => (
                  <label key={pm.key} className={`payment-card ${paymentMethod === pm.key ? 'selected' : ''}`}>
                    <input
                      type="radio" name="payment" value={pm.key}
                      checked={paymentMethod === pm.key}
                      onChange={() => setPaymentMethod(pm.key)}
                    />
                    <span className="pay-icon">{pm.icon}</span>
                    <span className="pay-label">{pm.label}</span>
                    {paymentMethod === pm.key && <FiCheck className="pay-check" />}
                  </label>
                ))}
              </div>
              {paymentMethod === 'cod' && (
                <p className="cod-note">💡 Pay with cash when your order is delivered. No online payment needed.</p>
              )}
            </div>

            {/* ── Order Notes ──────────────────────────────────── */}
            <div className="checkout-section">
              <h2>Order Notes (optional)</h2>
              <textarea
                className="form-input"
                placeholder="Special instructions for delivery (e.g., ring bell twice, leave at door)"
                rows={3}
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
            </div>
          </div>

          {/* ── Order Summary ────────────────────────────────── */}
          <div className="checkout-right">
            <div className="checkout-summary">
              <h2>Order Summary</h2>

              <div className="co-items">
                {cartItems.map(item => {
                  const pid = item.product?._id || item.product;
                  const img = item.product?.images?.[0]?.url || item.image;
                  return (
                    <div key={pid} className="co-item">
                      <img src={img} alt={item.name} className="co-item-img" />
                      <div className="co-item-info">
                        <div className="co-item-name">{item.name}</div>
                        <div className="co-item-unit">{item.unit} × {item.quantity}</div>
                      </div>
                      <div className="co-item-price">₹{(item.price * item.quantity).toFixed(0)}</div>
                    </div>
                  );
                })}
              </div>

              <div className="co-totals">
                <div className="co-row"><span>Subtotal</span><span>₹{cartSubtotal.toFixed(2)}</span></div>
                <div className="co-row">
                  <span>Delivery</span>
                  {deliveryFee === 0 ? <span className="free-tag">FREE</span> : <span>₹{deliveryFee}</span>}
                </div>
                <div className="co-divider" />
                <div className="co-row co-total"><span>Total</span><span>₹{cartTotal.toFixed(2)}</span></div>
              </div>

              <button
                className="btn btn-primary btn-lg place-order-btn"
                onClick={handlePlaceOrder}
                disabled={loading}
              >
                {loading ? 'Placing Order...' : `Place Order · ₹${cartTotal.toFixed(2)}`}
              </button>
              <p className="secure-note">🔒 Secure & encrypted checkout</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
