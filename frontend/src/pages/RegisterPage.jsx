// src/pages/RegisterPage.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import './AuthPages.css';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name:'', email:'', password:'', phone:'' });
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const validate = () => {
    if (!form.name.trim() || form.name.length < 2) { toast.error('Name must be at least 2 characters'); return false; }
    if (!form.email.trim()) { toast.error('Email is required'); return false; }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return false; }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const user = await register({ name: form.name.trim(), email: form.email.trim(), password: form.password, phone: form.phone.trim() || undefined });
      toast.success(`Account created! Welcome, ${user.name.split(' ')[0]}! 🎉`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  const strength = form.password.length === 0 ? 0 : form.password.length < 6 ? 1 : form.password.length < 10 ? 2 : 3;
  const strengthLabels = ['', 'Weak', 'Good', 'Strong'];
  const strengthColors = ['', '#ef4444', '#f59e0b', '#22c55e'];

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo"><Link to="/">🌿 FreshMart</Link></div>
        <h1>Create your account</h1>
        <p className="auth-subtitle">Join thousands of happy customers</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input type="text" name="name" className="form-input" placeholder="Priya Sharma" value={form.name} onChange={handleChange} autoFocus />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input type="email" name="email" className="form-input" placeholder="you@example.com" value={form.email} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label className="form-label">Phone Number (optional)</label>
            <input type="tel" name="phone" className="form-input" placeholder="10-digit mobile number" value={form.phone} onChange={handleChange} maxLength={10} />
          </div>
          <div className="form-group">
            <label className="form-label">Password *</label>
            <div className="input-wrapper">
              <input type={showPw ? 'text' : 'password'} name="password" className="form-input" placeholder="Min 6 characters" value={form.password} onChange={handleChange} />
              <button type="button" className="pw-toggle" onClick={() => setShowPw(p => !p)}>{showPw ? '🙈' : '👁️'}</button>
            </div>
            {form.password && (
              <div className="pw-strength">
                <div className="pw-bars">
                  {[1,2,3].map(i => (
                    <div key={i} className="pw-bar" style={{ background: i <= strength ? strengthColors[strength] : 'var(--color-border)' }} />
                  ))}
                </div>
                <span style={{ color: strengthColors[strength], fontSize:'0.75rem', fontWeight:600 }}>{strengthLabels[strength]}</span>
              </div>
            )}
          </div>
          <button type="submit" className="btn btn-primary auth-btn" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-terms">
          By registering, you agree to our <a href="#">Terms</a> and <a href="#">Privacy Policy</a>
        </p>
        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in →</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
