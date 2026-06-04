// src/components/common/ProductCard.jsx
import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiStar, FiShoppingCart, FiPlus, FiMinus } from 'react-icons/fi';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const { addToCart, updateQuantity, removeFromCart, isInCart, getCartItemQty } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const inCart  = isInCart(product._id);
  const qty     = getCartItemQty(product._id);
  const discount = product.discountPercent || (
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0
  );

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info('Please login to add items to cart');
      navigate('/login');
      return;
    }
    await addToCart(product._id, 1);
  };

  const handleIncrease = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await updateQuantity(product._id, qty + 1);
  };

  const handleDecrease = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (qty === 1) {
      await removeFromCart(product._id);
    } else {
      await updateQuantity(product._id, qty - 1);
    }
  };

  const imageUrl = product.images?.[0]?.url || 'https://via.placeholder.com/300x200?text=No+Image';

  return (
    <Link to={`/products/${product._id}`} className="product-card">
      <div className="product-image-wrapper">
        <img src={imageUrl} alt={product.name} className="product-image" loading="lazy" />

        {discount > 0 && (
          <span className="discount-badge">{discount}% OFF</span>
        )}

        {product.stock === 0 && (
          <div className="out-of-stock-overlay">Out of Stock</div>
        )}

        {product.stock > 0 && product.stock <= 10 && (
          <span className="low-stock-badge">Only {product.stock} left</span>
        )}
      </div>

      <div className="product-info">
        <div className="product-category">{product.category}</div>
        <h3 className="product-name">{product.name}</h3>
        <div className="product-unit">{product.unit}</div>

        {product.numReviews > 0 && (
          <div className="product-rating">
            <FiStar className="star-icon" />
            <span>{product.rating}</span>
            <span className="review-count">({product.numReviews})</span>
          </div>
        )}

        <div className="product-footer">
          <div className="product-price">
            <span className="price-current">₹{product.price}</span>
            {product.originalPrice > product.price && (
              <span className="price-original">₹{product.originalPrice}</span>
            )}
          </div>

          {product.stock === 0 ? (
            <button className="add-btn disabled" disabled>Unavailable</button>
          ) : inCart ? (
            <div className="qty-control" onClick={e => e.preventDefault()}>
              <button className="qty-btn" onClick={handleDecrease}><FiMinus /></button>
              <span className="qty-value">{qty}</span>
              <button className="qty-btn" onClick={handleIncrease}><FiPlus /></button>
            </div>
          ) : (
            <button className="add-btn" onClick={handleAddToCart}>
              <FiShoppingCart /> Add
            </button>
          )}
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
