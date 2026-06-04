// src/components/common/Spinner.jsx
import React from 'react';

const Spinner = ({ fullPage = false, size = 'md' }) => {
  const sizes = { sm: 24, md: 40, lg: 56 };
  const px = sizes[size] || 40;

  if (fullPage) {
    return (
      <div style={{
        position: 'fixed', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(247,249,247,0.85)', zIndex: 9999,
      }}>
        <div style={{
          width: px, height: px,
          border: '3px solid var(--color-border)',
          borderTopColor: 'var(--color-primary)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
      </div>
    );
  }

  return (
    <div className="spinner-overlay">
      <div className="spinner" style={{ width: px, height: px }} />
    </div>
  );
};

export default Spinner;
