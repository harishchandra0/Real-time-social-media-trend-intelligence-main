import React from 'react';
import { LayoutDashboard, Users, Database, TrendingUp, Sliders, FileText, Settings, LogOut, BarChart3, X } from 'lucide-react';

export default function AdminSidebar({ activeTab, onSelectTab, onLogout, isOpenMobile, onCloseMobile }) {
  const menuItems = [
    { id: 'Dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'Users', label: 'Users', icon: Users },
    { id: 'SocialMediaData', label: 'Social Media Data', icon: Database },
    { id: 'TrendManagement', label: 'Trend Management', icon: TrendingUp },
    { id: 'Predictions', label: 'Predictions', icon: Sliders },
    { id: 'Reports', label: 'Reports', icon: FileText },
    { id: 'Settings', label: 'Settings', icon: Settings }
  ];

  return (
    <>
      <aside className={`admin-fixed-sidebar ${isOpenMobile ? 'open-mobile' : ''}`}>
        <div className="afs-header">
          <div className="afs-brand-group">
            <div className="afs-icon-box">
              <BarChart3 size={22} className="text-white" />
            </div>
            <div className="afs-brand-text">
              <span className="afs-title">Social Trend Predictor</span>
              <span className="afs-subtitle">Admin Panel</span>
            </div>
          </div>
          <button className="afs-close-btn" onClick={onCloseMobile} title="Close Navigation Sidebar">
            <X size={20} />
          </button>
        </div>

        <nav className="afs-menu">
          <span className="afs-cat-label">NAVIGATION</span>
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                className={`afs-nav-item ${isActive ? 'active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  if (onCloseMobile) onCloseMobile();
                }}
              >
                <IconComponent size={18} />
                <span>{item.label}</span>
                {isActive && <span className="active-pill"></span>}
              </button>
            );
          })}
        </nav>

        <div className="afs-footer">
          <button className="afs-logout-btn" onClick={onLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {isOpenMobile && <div className="sidebar-backdrop" onClick={onCloseMobile}></div>}
    </>
  );
}
