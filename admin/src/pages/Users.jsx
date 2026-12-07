import React, { useState, useEffect } from 'react';
import { Users, UserPlus, Shield, Search, Trash2, Edit, CheckCircle2, RefreshCw, X, AlertCircle } from 'lucide-react';
import { adminApiService } from '../services/api';

export default function UsersPage() {
  const [userList, setUserList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [msg, setMsg] = useState('');

  const [newUser, setNewUser] = useState({ name: '', email: '', role: 'Data Analyst' });

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await adminApiService.getUsers();
      if (data) setUserList(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleAddUserSubmit = async (e) => {
    e.preventDefault();
    if (!newUser.name || !newUser.email) return;
    try {
      const res = await adminApiService.createUser(newUser);
      if (res && res.user) {
        setUserList(prev => [res.user, ...prev]);
        setMsg(`Analyst ${res.user.name} added successfully!`);
        setTimeout(() => setMsg(''), 3000);
      }
    } catch (err) {}
    setShowAddModal(false);
    setNewUser({ name: '', email: '', role: 'Data Analyst' });
  };

  const handleToggleStatus = async (id) => {
    try {
      await adminApiService.toggleUserStatus(id);
      setUserList(prev => prev.map(u => {
        if (u.id === id) {
          const newStatus = u.status === 'Active' ? 'Inactive' : 'Active';
          return { ...u, status: newStatus };
        }
        return u;
      }));
      setMsg(`User status updated.`);
      setTimeout(() => setMsg(''), 2500);
    } catch (e) {}
  };

  const handleDeleteUser = async (id) => {
    try {
      await adminApiService.deleteUser(id);
      setUserList(prev => prev.filter(u => u.id !== id));
      setMsg(`Analyst account deleted.`);
      setTimeout(() => setMsg(''), 2500);
    } catch (e) {}
    setDeleteConfirmId(null);
  };

  const filteredUsers = userList.filter(u =>
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-users-page fade-in">
      {/* Header Row */}
      <div className="ad-page-header">
        <div className="ahb-title-stack">
          <h1 className="ad-title">Users Management</h1>
          <p className="ad-sub">Manage platform analyst accounts, roles, and administrative access</p>
        </div>
        <button className="btn-action-primary" onClick={() => setShowAddModal(true)}>
          <UserPlus size={16} />
          <span>Add New Analyst</span>
        </button>
      </div>

      {msg && (
        <div className="dash-card section-card" style={{ padding: '0.75rem 1rem', background: 'rgba(22, 163, 74, 0.1)', borderColor: 'rgba(22, 163, 74, 0.3)' }}>
          <span className="font-bold text-emerald" style={{ fontSize: '0.85rem' }}>{msg}</span>
        </div>
      )}

      {/* Main Content White Card */}
      <div className="dash-card section-card">
        <div className="card-header-row">
          <div className="search-box-wrapper font-mono">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search analyst by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="admin-search-input"
            />
          </div>
          <span className="count-badge-text font-mono">
            {loading ? <RefreshCw size={14} className="spin" /> : `${filteredUsers.length} Analysts Found`}
          </span>
        </div>

        <div className="table-responsive">
          <table className="academic-admin-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Name</th>
                <th>Email Address</th>
                <th>Role</th>
                <th>Joined Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id}>
                  <td className="font-mono font-bold text-navy">{u.id}</td>
                  <td className="font-bold">{u.name}</td>
                  <td className="font-mono">{u.email}</td>
                  <td>
                    <span className="role-chip-pill font-mono">
                      <Shield size={13} className="text-navy" />
                      <span>{u.role}</span>
                    </span>
                  </td>
                  <td className="font-mono">{u.joined}</td>
                  <td>
                    <button
                      onClick={() => handleToggleStatus(u.id)}
                      className={`status-badge-chip ${u.status === 'Active' ? 'badge-increasing' : 'badge-stable'}`}
                      style={{ cursor: 'pointer', border: 'none' }}
                      title="Click to toggle status"
                    >
                      {u.status}
                    </button>
                  </td>
                  <td>
                    <div className="action-buttons-row">
                      <button
                        className="btn-action-icon danger"
                        onClick={() => setDeleteConfirmId(u.id)}
                        title="Delete User"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="sidebar-backdrop" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="dash-card" style={{ width: '420px', maxWidth: '90%' }}>
            <div className="card-header-row" style={{ marginBottom: '1rem' }}>
              <h3 className="chr-title">Add New Analyst Account</h3>
              <button className="afs-close-btn" style={{ display: 'block', color: 'var(--text-primary)' }} onClick={() => setShowAddModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAddUserSubmit} className="settings-form font-mono">
              <div className="form-group-item">
                <label className="fg-label font-main">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Robert Vance"
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  className="admin-input-styled"
                />
              </div>
              <div className="form-group-item">
                <label className="fg-label font-main">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="robert.vance@socialtrend.edu"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  className="admin-input-styled"
                />
              </div>
              <div className="form-group-item">
                <label className="fg-label font-main">Role</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}
                  className="admin-input-styled"
                >
                  <option value="Data Analyst">Data Analyst</option>
                  <option value="Lead Data Analyst">Lead Data Analyst</option>
                  <option value="Data Engineer">Data Engineer</option>
                  <option value="Research Fellow">Research Fellow</option>
                </select>
              </div>
              <div className="form-actions-row" style={{ marginTop: '0.5rem' }}>
                <button type="submit" className="btn-action-primary" style={{ width: '100%' }}>
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="sidebar-backdrop" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="dash-card" style={{ width: '380px', maxWidth: '90%', textAlign: 'center' }}>
            <AlertCircle size={36} className="text-amber" style={{ margin: '0 auto 0.75rem' }} />
            <h3 className="chr-title" style={{ marginBottom: '0.5rem' }}>Confirm Delete</h3>
            <p className="chr-desc" style={{ marginBottom: '1.25rem' }}>Are you sure you want to delete this analyst user account? This action cannot be undone.</p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button className="btn-table-action" onClick={() => setDeleteConfirmId(null)}>Cancel</button>
              <button className="btn-action-primary" style={{ background: '#dc2626' }} onClick={() => handleDeleteUser(deleteConfirmId)}>Confirm Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
