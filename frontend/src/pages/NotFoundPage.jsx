// src/pages/NotFoundPage.jsx
import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minHeight:'80vh', textAlign:'center', padding:'2rem', gap:'1rem' }}>
    <div style={{ fontSize:'5rem' }}>🥦</div>
    <h1 style={{ fontSize:'3rem', fontFamily:'var(--font-heading)' }}>404</h1>
    <h2 style={{ fontSize:'1.375rem', color:'var(--color-text-primary)' }}>Page Not Found</h2>
    <p style={{ color:'var(--color-text-muted)', maxWidth:'340px' }}>
      Looks like this page wandered off the shelf. Let's get you back to shopping.
    </p>
    <Link to="/" className="btn btn-primary btn-lg" style={{ marginTop:'0.5rem' }}>
      🏠 Back to Home
    </Link>
  </div>
);

export default NotFoundPage;
