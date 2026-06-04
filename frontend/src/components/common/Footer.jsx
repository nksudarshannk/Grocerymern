// src/components/common/Footer.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer = () => (
  <footer className="footer">
    <div className="container footer-inner">
      <div className="footer-brand">
        <Link to="/" className="footer-logo">
          <span>🌿</span> FreshMart
        </Link>
        <p>Delivering fresh groceries to your doorstep in hours. Quality guaranteed.</p>
      </div>
      <div className="footer-links">
        <div className="footer-col">
          <h4>Shop</h4>
          <Link to="/products?category=fruits">Fruits & Vegetables</Link>
          <Link to="/products?category=dairy">Dairy & Eggs</Link>
          <Link to="/products?category=snacks">Snacks</Link>
          <Link to="/products?category=staples">Staples</Link>
        </div>
        <div className="footer-col">
          <h4>Account</h4>
          <Link to="/profile">My Profile</Link>
          <Link to="/orders">My Orders</Link>
          <Link to="/cart">Cart</Link>
        </div>
        <div className="footer-col">
          <h4>Company</h4>
          <a href="#">About Us</a>
          <a href="#">Contact</a>
          <a href="#">Privacy Policy</a>
          <a href="#">Terms of Service</a>
        </div>
      </div>
    </div>
    <div className="footer-bottom">
      <div className="container">
        <p>© {new Date().getFullYear()} FreshMart. Built for portfolio purposes.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
