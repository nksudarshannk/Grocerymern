// src/pages/CartPage.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { FiTrash2, FiPlus, FiMinus, FiShoppingBag, FiArrowRight, FiTruck } from 'react-icons/fi';
import './CartPage.css';

const CartPage = () => {
  const { cartItems, cartSubtotal, cartTotal, deliveryFee, updateQuantity, removeFromCart, clearCart } = useCart();
  const navigate = useNavigate();

  if (cartItems.length === 0) {
    return (
      <div className="cart-empty">
        <div className="container cart-empty-inner">
          <span className="empty-icon">🛒</span>
          <h2>Your cart is empty</h2>
          <p>Add some fresh groceries to get started!</p>
          <Link to="/products" className="btn btn-primary btn-lg">
            <FiShoppingBag /> Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <div className="cart-header">
          <h1>My Cart</h1>
          <button className="clear-all-btn" onClick={clearCart}>Clear All</button>
        </div>

        <div className="cart-layout">
          {/* Cart Items */}
          <div className="cart-items-list">
            {cartItems.map((item) => {
              const product = item.product || {};
              const productId = product._id || item.product;
              const imageUrl = product.images?.[0]?.url || item.image || 'https://via.placeholder.com/80';

              return (
                <div key={productId} className="cart-item">
                  <img src={imageUrl} alt={item.name} className="cart-item-img" />
                  <div className="cart-item-info">
                    <Link to={`/products/${productId}`} className="cart-item-name">
                      {item.name}
                    </Link>
                    <div className="cart-item-unit">{item.unit}</div>
                    <div className="cart-item-price">₹{item.price} each</div>
                  </div>
                  <div className="cart-item-controls">
                    <div className="cart-qty">
                      <button
                        className="cart-qty-btn"
                        onClick={() => item.quantity === 1
                          ? removeFromCart(productId)
                          : updateQuantity(productId, item.quantity - 1)
                        }
                      ><FiMinus /></button>
                      <span>{item.quantity}</span>
                      <button
                        className="cart-qty-btn"
                        onClick={() => updateQuantity(productId, item.quantity + 1)}
                      ><FiPlus /></button>
                    </div>
                    <div className="cart-item-total">₹{(item.price * item.quantity).toFixed(2)}</div>
                    <button className="remove-btn" onClick={() => removeFromCart(productId)} title="Remove">
                      <FiTrash2 />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="cart-summary">
            <div className="summary-card">
              <h2>Order Summary</h2>
              <div className="summary-rows">
                <div className="summary-row">
                  <span>Subtotal ({cartItems.reduce((s,i)=>s+i.quantity,0)} items)</span>
                  <span>₹{cartSubtotal.toFixed(2)}</span>
                </div>
                <div className="summary-row">
                  <span className="delivery-label">
                    <FiTruck /> Delivery
                  </span>
                  {deliveryFee === 0
                    ? <span className="free-tag">FREE</span>
                    : <span>₹{deliveryFee}</span>
                  }
                </div>
                {deliveryFee > 0 && (
                  <p className="free-delivery-hint">
                    Add ₹{(499 - cartSubtotal).toFixed(0)} more for free delivery
                  </p>
                )}
                <div className="summary-divider" />
                <div className="summary-row total-row">
                  <span>Total</span>
                  <span>₹{cartTotal.toFixed(2)}</span>
                </div>
              </div>
              <button
                className="btn btn-primary btn-lg checkout-btn"
                onClick={() => navigate('/checkout')}
              >
                Proceed to Checkout <FiArrowRight />
              </button>
              <Link to="/products" className="continue-shopping">
                ← Continue Shopping
              </Link>
            </div>

            {/* Delivery perk */}
            <div className="delivery-perk">
              <FiTruck className="perk-icon" />
              <div>
                <strong>Free Delivery</strong> on orders above ₹499
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
