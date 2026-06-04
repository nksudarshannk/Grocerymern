// src/pages/ProfilePage.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../api/services';
import { toast } from 'react-toastify';
import { FiUser, FiPackage, FiMapPin, FiLock } from 'react-icons/fi';
import './ProfilePage.css';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const [tab, setTab] = useState('profile');
  const [stats, setStats] = useState({ totalOrders:0, delivered:0, pending:0 });
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pwForm, setPwForm] = useState({ currentPassword:'', newPassword:'', confirmPassword:'' });

  // Address form
  const [addrForm, setAddrForm] = useState({ label:'Home', street:'', city:'', state:'', pincode:'', isDefault:false });
  const [addingAddr, setAddingAddr] = useState(false);

  useEffect(() => {
    authAPI.getStats().then(r => setStats(r.data.data)).catch(()=>{});
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await authAPI.updateProfile(form);
      updateUser(data.data.user);
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
    finally { setSaving(false); }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) { toast.error('Passwords do not match'); return; }
    setSaving(true);
    try {
      await authAPI.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      toast.success('Password changed successfully!');
      setPwForm({ currentPassword:'', newPassword:'', confirmPassword:'' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddingAddr(true);
    try {
      const { data } = await authAPI.addAddress(addrForm);
      updateUser({ ...user, addresses: data.data.addresses });
      toast.success('Address added!');
      setAddrForm({ label:'Home', street:'', city:'', state:'', pincode:'', isDefault:false });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add address'); }
    finally { setAddingAddr(false); }
  };

  const handleDeleteAddress = async (id) => {
    if (!window.confirm('Remove this address?')) return;
    try {
      const { data } = await authAPI.deleteAddress(id);
      updateUser({ ...user, addresses: data.data.addresses });
      toast.info('Address removed');
    } catch { toast.error('Failed to remove address'); }
  };

  const TABS = [
    { key:'profile',  icon:<FiUser />,    label:'Profile' },
    { key:'password', icon:<FiLock />,     label:'Password' },
    { key:'address',  icon:<FiMapPin />,   label:'Addresses' },
  ];

  return (
    <div className="profile-page">
      <div className="container">
        {/* Header */}
        <div className="profile-hero">
          <div className="profile-avatar-lg">{user?.name?.charAt(0).toUpperCase()}</div>
          <div>
            <h1>{user?.name}</h1>
            <p>{user?.email}</p>
          </div>
          <div className="profile-stats">
            <div className="pstat"><strong>{stats.totalOrders}</strong><span>Orders</span></div>
            <div className="pstat"><strong>{stats.delivered}</strong><span>Delivered</span></div>
            <div className="pstat"><strong>{stats.pending}</strong><span>Pending</span></div>
          </div>
        </div>

        <div className="profile-layout">
          {/* Tabs */}
          <nav className="profile-nav">
            {TABS.map(t => (
              <button key={t.key} className={`profile-tab ${tab===t.key?'active':''}`} onClick={()=>setTab(t.key)}>
                {t.icon} {t.label}
              </button>
            ))}
          </nav>

          {/* Tab Content */}
          <div className="profile-content">

            {tab==='profile' && (
              <div className="profile-card">
                <h2>Personal Information</h2>
                <form onSubmit={handleProfileSave} className="profile-form">
                  <div className="form-group">
                    <label className="form-label">Full Name</label>
                    <input className="form-input" value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="Your full name" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Email</label>
                    <input className="form-input" value={user?.email} disabled style={{opacity:.6}} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input className="form-input" value={form.phone} onChange={e=>setForm(p=>({...p,phone:e.target.value}))} placeholder="10-digit mobile number" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Account Role</label>
                    <input className="form-input" value={user?.role === 'admin' ? 'Administrator' : 'Customer'} disabled style={{opacity:.6}} />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
                </form>
              </div>
            )}

            {tab==='password' && (
              <div className="profile-card">
                <h2>Change Password</h2>
                <form onSubmit={handlePasswordChange} className="profile-form">
                  <div className="form-group">
                    <label className="form-label">Current Password</label>
                    <input type="password" className="form-input" value={pwForm.currentPassword} onChange={e=>setPwForm(p=>({...p,currentPassword:e.target.value}))} placeholder="Enter current password" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">New Password</label>
                    <input type="password" className="form-input" value={pwForm.newPassword} onChange={e=>setPwForm(p=>({...p,newPassword:e.target.value}))} placeholder="Min 6 characters" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirm New Password</label>
                    <input type="password" className="form-input" value={pwForm.confirmPassword} onChange={e=>setPwForm(p=>({...p,confirmPassword:e.target.value}))} placeholder="Repeat new password" />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Changing...' : 'Change Password'}</button>
                </form>
              </div>
            )}

            {tab==='address' && (
              <div>
                {/* Saved addresses */}
                {user?.addresses?.length > 0 && (
                  <div className="profile-card" style={{marginBottom:'var(--space-4)'}}>
                    <h2>Saved Addresses</h2>
                    <div className="addr-list">
                      {user.addresses.map(addr => (
                        <div key={addr._id} className="addr-row">
                          <div>
                            <div className="addr-row-label">{addr.label} {addr.isDefault && <span className="default-badge">Default</span>}</div>
                            <div className="addr-row-text">{addr.street}, {addr.city}, {addr.state} – {addr.pincode}</div>
                          </div>
                          <button className="btn btn-danger btn-sm" onClick={()=>handleDeleteAddress(addr._id)}>Remove</button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Add new address */}
                <div className="profile-card">
                  <h2>Add New Address</h2>
                  <form onSubmit={handleAddAddress} className="profile-form">
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Label</label>
                        <select className="form-input" value={addrForm.label} onChange={e=>setAddrForm(p=>({...p,label:e.target.value}))}>
                          <option>Home</option><option>Office</option><option>Other</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Pincode</label>
                        <input className="form-input" value={addrForm.pincode} onChange={e=>setAddrForm(p=>({...p,pincode:e.target.value}))} placeholder="6-digit pincode" maxLength={6} />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Street Address</label>
                      <input className="form-input" value={addrForm.street} onChange={e=>setAddrForm(p=>({...p,street:e.target.value}))} placeholder="House/Flat no, Street, Landmark" />
                    </div>
                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">City</label>
                        <input className="form-input" value={addrForm.city} onChange={e=>setAddrForm(p=>({...p,city:e.target.value}))} placeholder="City" />
                      </div>
                      <div className="form-group">
                        <label className="form-label">State</label>
                        <input className="form-input" value={addrForm.state} onChange={e=>setAddrForm(p=>({...p,state:e.target.value}))} placeholder="State" />
                      </div>
                    </div>
                    <label className="toggle-label">
                      <input type="checkbox" checked={addrForm.isDefault} onChange={e=>setAddrForm(p=>({...p,isDefault:e.target.checked}))} />
                      <span>Set as default address</span>
                    </label>
                    <button type="submit" className="btn btn-primary" disabled={addingAddr}>{addingAddr ? 'Adding...' : 'Add Address'}</button>
                  </form>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
