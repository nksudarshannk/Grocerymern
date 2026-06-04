// src/pages/LoginPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './AuthPages.css';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try {
      const user = await login(form.email.trim(), form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}! 👋`);
      navigate(user.role === 'admin' ? '/admin' : '/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Please try again.');
    } finally { setLoading(false); }
  };

  // Quick-fill demo credentials
  const fillDemo = (role) => {
    if (role === 'admin') setForm({ email: 'admin@freshmart.com', password: 'admin123' });
    else setForm({ email: 'priya@example.com', password: 'password123' });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo"><Link to="/">🌿 FreshMart</Link></div>
        <h1>Welcome back</h1>
        <p className="auth-subtitle">Sign in to continue shopping fresh</p>

        {params.get('session') === 'expired' && (
          <div className="auth-alert">Your session expired. Please log in again.</div>
        )}

        {/* Demo credential buttons */}
        <div className="demo-btns">
          <button className="demo-btn" onClick={() => fillDemo('user')}>👤 Demo User</button>
          <button className="demo-btn" onClick={() => fillDemo('admin')}>🔑 Demo Admin</button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email" name="email"
              className="form-input" placeholder="you@example.com"
              value={form.email} onChange={handleChange} autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-wrapper">
              <input
                type={showPw ? 'text' : 'password'} name="password"
                className="form-input" placeholder="Your password"
                value={form.password} onChange={handleChange}
              />
              <button type="button" className="pw-toggle" onClick={() => setShowPw(p => !p)}>
                {showPw ? '🙈' : '👁️'}
              </button>
            </div>
          </div>
          <button type="submit" className="btn btn-primary auth-btn" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Create one →</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
