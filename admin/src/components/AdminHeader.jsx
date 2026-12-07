import React from 'react';
import { Menu, Bell, User, Sun, Moon } from 'lucide-react';

export default function AdminHeader({ title = 'Admin Dashboard', adminName = 'Alex Morgan', theme, onToggleTheme, onOpenMobileSidebar }) {
  return (
    <header className="admin-header-bar">
      <div className="ahb-left">
        <button className="ahb-mobile-toggle" onClick={onOpenMobileSidebar} title="Toggle Navigation Drawer">
          <Menu size={20} />
        </button>

        <div className="ahb-title-stack">
          <h2 className="ahb-page-title">{title}</h2>
          <span className="ahb-breadcrumb">System Analytics & Management</span>
        </div>
      </div>

      <div className="ahb-right">
        {/* Theme Toggle */}
        <button className="ahb-icon-btn" onClick={onToggleTheme} title="Toggle Dark/Light Mode">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notification Icon */}
        <button className="ahb-icon-btn" title="System Notifications">
          <Bell size={18} />
          <span className="notif-badge"></span>
        </button>

        {/* Admin Profile & Avatar */}
        <div className="ahb-profile-group">
          <div className="ahb-avatar-box">
            <User size={18} className="text-navy" />
          </div>
          <div className="ahb-admin-info">
            <span className="ahb-admin-name">{adminName}</span>
            <span className="ahb-admin-role">Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}
