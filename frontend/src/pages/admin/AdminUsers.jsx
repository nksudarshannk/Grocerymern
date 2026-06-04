// src/pages/admin/AdminUsers.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { adminAPI } from '../../api/services';
import Spinner from '../../components/common/Spinner';
import { toast } from 'react-toastify';
import { FiSearch } from 'react-icons/fi';
import './Admin.css';

const AdminUsers = () => {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [page,    setPage]    = useState(1);
  const [total,   setTotal]   = useState(0);
  const LIMIT = 20;

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await adminAPI.getAllUsers({ page, limit: LIMIT });
      setUsers(data.data.users);
      setTotal(data.data.pagination.total);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggle = async (user) => {
    if (user.role === 'admin') { toast.error('Cannot deactivate admin accounts'); return; }
    try {
      await adminAPI.toggleUserStatus(user._id);
      toast.success(`User ${user.isActive ? 'deactivated' : 'activated'}`);
      fetchUsers();
    } catch (err) { toast.error(err.response?.data?.message || 'Action failed'); }
  };

  return (
    <div className="admin-page">
      <div className="admin-container">
        <div className="admin-header">
          <div><h1>Users</h1><p className="admin-subtitle">{total} registered users</p></div>
        </div>
        {loading ? <Spinner /> : (
          <>
            <div className="admin-card" style={{padding:0}}>
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead><tr><th>User</th><th>Phone</th><th>Role</th><th>Joined</th><th>Status</th><th>Action</th></tr></thead>
                  <tbody>
                    {users.length===0 ? (
                      <tr><td colSpan={6} style={{textAlign:'center',padding:'3rem',color:'var(--color-text-muted)'}}>No users found</td></tr>
                    ) : users.map(user=>(
                      <tr key={user._id}>
                        <td>
                          <div style={{display:'flex',alignItems:'center',gap:'var(--space-3)'}}>
                            <div style={{width:36,height:36,borderRadius:'50%',background:'var(--color-primary)',color:'#fff',display:'flex',alignItems:'center',justifyContent:'center',fontWeight:700,fontSize:'0.875rem',flexShrink:0}}>
                              {user.name?.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="cell-name">{user.name}</div>
                              <div className="cell-sub">{user.email}</div>
                            </div>
                          </div>
                        </td>
                        <td>{user.phone || '—'}</td>
                        <td>
                          <span className="status-pill" style={user.role==='admin'?{background:'#f5f3ff',color:'#7c3aed'}:{background:'#f0f9ff',color:'#0369a1'}}>
                            {user.role}
                          </span>
                        </td>
                        <td className="cell-sub">{new Date(user.createdAt).toLocaleDateString('en-IN')}</td>
                        <td>
                          <span className="status-pill" style={user.isActive?{background:'#f0fdf4',color:'#15803d'}:{background:'#fef2f2',color:'#b91c1c'}}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td>
                          {user.role !== 'admin' && (
                            <button
                              className={`btn btn-sm ${user.isActive ? 'btn-danger' : 'btn-outline'}`}
                              onClick={() => handleToggle(user)}
                            >
                              {user.isActive ? 'Deactivate' : 'Activate'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="admin-pagination">
              <span>Showing {Math.min((page-1)*LIMIT+1,total)}–{Math.min(page*LIMIT,total)} of {total}</span>
              <div className="admin-pagination-btns">
                <button className="btn btn-outline btn-sm" disabled={page===1} onClick={()=>setPage(p=>p-1)}>← Prev</button>
                <button className="btn btn-outline btn-sm" disabled={page*LIMIT>=total} onClick={()=>setPage(p=>p+1)}>Next →</button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
export default AdminUsers;
