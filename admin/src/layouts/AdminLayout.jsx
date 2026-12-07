import React, { useState } from 'react';
import AdminSidebar from '../components/AdminSidebar';
import AdminHeader from '../components/AdminHeader';

export default function AdminLayout({ children, activeTab, onSelectTab, theme, onToggleTheme, onLogout, adminUser }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const getPageTitle = (tab) => {
    switch (tab) {
      case 'Dashboard': return 'Admin Dashboard';
      case 'Users': return 'Users Management';
      case 'SocialMediaData': return 'Social Media Data';
      case 'TrendManagement': return 'Trend Management';
      case 'Predictions': return 'Predictions Calibration';
      case 'Reports': return 'System Reports';
      case 'Settings': return 'Admin Settings';
      default: return 'Admin Dashboard';
    }
  };

  return (
    <div className="admin-master-wrapper" data-theme={theme}>
      {/* Fixed Left Sidebar */}
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        onLogout={onLogout}
        isOpenMobile={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="admin-main-container">
        <AdminHeader
          title={getPageTitle(activeTab)}
          adminName={adminUser?.name || 'Alex Morgan'}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        />

        <main className="admin-page-body">
          {children}
        </main>
      </div>
    </div>
  );
}
