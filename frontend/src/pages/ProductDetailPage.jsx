// src/pages/ProductDetailPage.jsx
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { productAPI } from '../api/services';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import Spinner from '../components/common/Spinner';
import ProductCard from '../components/common/ProductCard';
import {
  FiStar, FiShoppingCart, FiPlus, FiMinus,
  FiTruck, FiShield, FiRefreshCw, FiChevronRight
} from 'react-icons/fi';
import './ProductDetailPage.css';

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const { addToCart, updateQuantity, removeFromCart, isInCart, getCartItemQty } = useCart();

  const [product,  setProduct]  = useState(null);
  const [related,  setRelated]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [imgIndex, setImgIndex] = useState(0);

  // Review form
  const [rating,  setRating]  = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const inCart = product ? isInCart(product._id) : false;
  const qty    = product ? getCartItemQty(product._id) : 0;

  useEffect(() => {
    window.scrollTo(0, 0);
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await productAPI.getById(id);
        setProduct(data.data.product);
        setRelated(data.data.related);
        setImgIndex(0);
      } catch {
        toast.error('Product not found');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.info('Please login to add items to cart');
      navigate('/login');
      return;
    }
    await addToCart(product._id, 1);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    if (!comment.trim()) { toast.error('Please write a comment'); return; }
    setSubmitting(true);
    try {
      await productAPI.addReview(product._id, { rating, comment });
      toast.success('Review submitted!');
      // Refresh product data
      const { data } = await productAPI.getById(id);
      setProduct(data.data.product);
      setComment(''); setRating(5);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner fullPage />;
  if (!product) return null;

  const discount = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const images = product.images?.length > 0
    ? product.images
    : [{ url: 'https://via.placeholder.com/500x400?text=No+Image', altText: '' }];

  return (
    <div className="detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <nav className="breadcrumb">
          <Link to="/">Home</Link>
          <FiChevronRight />
          <Link to="/products">Products</Link>
          <FiChevronRight />
          <Link to={`/products?category=${product.category}`}>{product.category}</Link>
          <FiChevronRight />
          <span>{product.name}</span>
        </nav>

        {/* Main content */}
        <div className="detail-grid">
          {/* Images */}
          <div className="detail-images">
            <div className="main-image-wrapper">
              <img
                src={images[imgIndex]?.url}
                alt={product.name}
                className="main-image"
              />
              {discount > 0 && (
                <span className="detail-discount-badge">{discount}% OFF</span>
              )}
              {product.stock === 0 && (
                <div className="detail-oos">Out of Stock</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="thumbnail-strip">
                {images.map((img, i) => (
                  <button
                    key={i}
                    className={`thumbnail ${i === imgIndex ? 'active' : ''}`}
                    onClick={() => setImgIndex(i)}
                  >
                    <img src={img.url} alt={img.altText || product.name} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="detail-info">
            {product.brand && <div className="detail-brand">{product.brand}</div>}
            <h1 className="detail-name">{product.name}</h1>
            <div className="detail-unit">{product.unit}</div>

            {product.numReviews > 0 && (
              <div className="detail-rating">
                {[1,2,3,4,5].map(s => (
                  <FiStar key={s} className={s <= Math.round(product.rating) ? 'star filled' : 'star'} />
                ))}
                <span className="rating-val">{product.rating}</span>
                <span className="rating-count">{product.numReviews} reviews</span>
              </div>
            )}

            {/* Price */}
            <div className="detail-price-row">
              <span className="detail-price">₹{product.price}</span>
              {product.originalPrice > product.price && (
                <>
                  <span className="detail-original">₹{product.originalPrice}</span>
                  <span className="detail-saving">Save ₹{product.originalPrice - product.price}</span>
                </>
              )}
            </div>

            <p className="detail-description">{product.description}</p>

            {/* Tags */}
            {product.tags?.length > 0 && (
              <div className="detail-tags">
                {product.tags.map(tag => (
                  <span key={tag} className="detail-tag">{tag}</span>
                ))}
              </div>
            )}

            {/* Stock info */}
            <div className="stock-info">
              {product.stock === 0 ? (
                <span className="stock-out">● Out of Stock</span>
              ) : product.stock <= 10 ? (
                <span className="stock-low">● Only {product.stock} left in stock</span>
              ) : (
                <span className="stock-ok">● In Stock</span>
              )}
            </div>

            {/* Cart controls */}
            <div className="detail-cart-row">
              {product.stock === 0 ? (
                <button className="btn btn-outline" disabled>Notify Me</button>
              ) : inCart ? (
                <div className="detail-qty-control">
                  <button
                    className="qty-btn-lg"
                    onClick={() => qty === 1 ? removeFromCart(product._id) : updateQuantity(product._id, qty - 1)}
                  ><FiMinus /></button>
                  <span className="qty-val-lg">{qty}</span>
                  <button className="qty-btn-lg" onClick={() => updateQuantity(product._id, qty + 1)}>
                    <FiPlus />
                  </button>
                </div>
              ) : (
                <button className="btn btn-primary btn-lg" onClick={handleAddToCart}>
                  <FiShoppingCart /> Add to Cart
                </button>
              )}

              {inCart && (
                <Link to="/cart" className="btn btn-outline btn-lg">View Cart →</Link>
              )}
            </div>

            {/* Delivery info */}
            <div className="detail-perks">
              <div className="perk"><FiTruck /><span>Free delivery on orders above ₹499</span></div>
              <div className="perk"><FiRefreshCw /><span>Easy returns within 24 hours</span></div>
              <div className="perk"><FiShield /><span>Quality guaranteed or full refund</span></div>
            </div>
          </div>
        </div>

        {/* Nutritional Info */}
        {product.nutritionalInfo && Object.keys(product.nutritionalInfo).some(k => product.nutritionalInfo[k]) && (
          <section className="detail-section">
            <h2>Nutritional Information</h2>
            <div className="nutrition-grid">
              {Object.entries(product.nutritionalInfo).map(([key, val]) =>
                val ? (
                  <div key={key} className="nutrition-item">
                    <span className="nut-label">{key.charAt(0).toUpperCase() + key.slice(1)}</span>
                    <span className="nut-value">{val}g</span>
                  </div>
                ) : null
              )}
            </div>
          </section>
        )}

        {/* Reviews */}
        <section className="detail-section">
          <h2>Customer Reviews ({product.numReviews})</h2>

          {/* Write a review */}
          {isAuthenticated ? (
            <form className="review-form" onSubmit={handleSubmitReview}>
              <h3>Write a Review</h3>
              <div className="star-picker">
                {[1,2,3,4,5].map(s => (
                  <button
                    key={s} type="button"
                    className={s <= rating ? 'star-pick filled' : 'star-pick'}
                    onClick={() => setRating(s)}
                  >★</button>
                ))}
              </div>
              <textarea
                className="form-input"
                placeholder="Share your experience with this product..."
                rows={3}
                value={comment}
                onChange={e => setComment(e.target.value)}
              />
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <p className="login-prompt">
              <Link to="/login">Login</Link> to write a review
            </p>
          )}

          {/* Review list */}
          {product.reviews?.length > 0 ? (
            <div className="reviews-list">
              {product.reviews.map(review => (
                <div key={review._id} className="review-card">
                  <div className="review-header">
                    <div className="reviewer-avatar">{review.name?.charAt(0)}</div>
                    <div>
                      <div className="reviewer-name">{review.name}</div>
                      <div className="review-stars">
                        {'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}
                      </div>
                    </div>
                    <div className="review-date">
                      {new Date(review.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
                    </div>
                  </div>
                  <p className="review-comment">{review.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-reviews">No reviews yet. Be the first to review!</p>
          )}
        </section>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="detail-section">
            <h2>You Might Also Like</h2>
            <div className="product-grid">
              {related.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetailPage;
