import React, { useState } from 'react';
import { Settings as SettingsIcon, Database, Save, Check, Lock, User, Bell } from 'lucide-react';
import { adminApiService } from '../services/api';

export default function SettingsPage() {
  const [profileMsg, setProfileMsg] = useState('');
  const [passMsg, setPassMsg] = useState('');

  const [name, setName] = useState('Alex Morgan');
  const [email, setEmail] = useState('admin@trendpredictor.com');
  const [notifications, setNotifications] = useState(true);

  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await adminApiService.updateProfile({ name, email, notifications });
      setProfileMsg('Administrator profile updated successfully!');
      setTimeout(() => setProfileMsg(''), 3000);
    } catch (err) {}
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPass !== confirmPass) {
      setPassMsg('New passwords do not match!');
      return;
    }
    try {
      await adminApiService.changePassword(oldPass, newPass);
      setPassMsg('Password changed successfully!');
      setOldPass('');
      setNewPass('');
      setConfirmPass('');
      setTimeout(() => setPassMsg(''), 3000);
    } catch (err) {}
  };

  return (
    <div className="admin-settings-page fade-in">
      {/* Header Row */}
      <div className="ad-page-header">
        <div className="ahb-title-stack">
          <h1 className="ad-title">Admin Settings</h1>
          <p className="ad-sub">Update administrator profile, change password, and notification preferences</p>
        </div>
      </div>

      <div className="dash-two-col-grid">
        {/* Administrator Profile Settings */}
        <div className="dash-card section-card">
          <div className="card-header-row">
            <div className="chr-title-group">
              <User size={20} className="text-navy" />
              <h3 className="chr-title">Administrator Profile</h3>
            </div>
          </div>

          {profileMsg && (
            <div style={{ padding: '0.5rem 0.85rem', background: 'rgba(22, 163, 74, 0.1)', borderRadius: '6px' }}>
              <span className="font-bold text-emerald" style={{ fontSize: '0.8rem' }}>{profileMsg}</span>
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="settings-form font-mono">
            <div className="form-group-item">
              <label className="fg-label font-main">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="admin-input-styled"
              />
            </div>

            <div className="form-group-item">
              <label className="fg-label font-main">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="admin-input-styled"
              />
            </div>

            <div className="form-group-item" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem' }}>
              <label className="fg-label font-main" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Bell size={16} />
                <span>System Email Notifications</span>
              </label>
              <input
                type="checkbox"
                checked={notifications}
                onChange={(e) => setNotifications(e.target.checked)}
                style={{ width: '18px', height: '18px', cursor: 'pointer' }}
              />
            </div>

            <div className="form-actions-row">
              <button type="submit" className="btn-action-primary">
                <Save size={16} />
                <span>Save Profile Changes</span>
              </button>
            </div>
          </form>
        </div>

        {/* Change Password Settings */}
        <div className="dash-card section-card">
          <div className="card-header-row">
            <div className="chr-title-group">
              <Lock size={20} className="text-navy" />
              <h3 className="chr-title">Security & Password</h3>
            </div>
          </div>

          {passMsg && (
            <div style={{ padding: '0.5rem 0.85rem', background: passMsg.includes('not match') ? 'rgba(239, 68, 68, 0.1)' : 'rgba(22, 163, 74, 0.1)', borderRadius: '6px' }}>
              <span className={`font-bold ${passMsg.includes('not match') ? 'text-amber' : 'text-emerald'}`} style={{ fontSize: '0.8rem' }}>{passMsg}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="settings-form font-mono">
            <div className="form-group-item">
              <label className="fg-label font-main">Current Password</label>
              <input
                type="password"
                required
                value={oldPass}
                onChange={(e) => setOldPass(e.target.value)}
                className="admin-input-styled"
              />
            </div>

            <div className="form-group-item">
              <label className="fg-label font-main">New Password</label>
              <input
                type="password"
                required
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="admin-input-styled"
              />
            </div>

            <div className="form-group-item">
              <label className="fg-label font-main">Confirm New Password</label>
              <input
                type="password"
                required
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                className="admin-input-styled"
              />
            </div>

            <div className="form-actions-row">
              <button type="submit" className="btn-action-primary">
                <Check size={16} />
                <span>Update Password</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
