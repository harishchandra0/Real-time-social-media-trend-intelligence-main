import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AdminLayout from './layouts/AdminLayout';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import SocialData from './pages/SocialData';
import Trends from './pages/Trends';
import Predictions from './pages/Predictions';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import { adminApiService } from './services/api';

export default function App() {
  const [theme, setTheme] = useState('light');
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const token = localStorage.getItem('adminToken');
    return !!token;
  });

  const [activeTab, setActiveTab] = useState('Dashboard');
  const [adminUser, setAdminUser] = useState(() => {
    const savedUser = localStorage.getItem('adminUser');
    if (savedUser) {
      try { return JSON.parse(savedUser); } catch (e) {}
    }
    return {
      name: 'Alex Morgan',
      email: 'admin@trendpredictor.com',
      role: 'Admin',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    };
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLoginSuccess = (userData) => {
    setAdminUser(userData);
    setIsAuthenticated(true);
    setActiveTab('Dashboard');
  };

  const handleLogout = () => {
    adminApiService.logout();
    setIsAuthenticated(false);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/" replace />
            ) : (
              <AdminLogin onLoginSuccess={handleLoginSuccess} />
            )
          }
        />

        <Route
          path="/*"
          element={
            isAuthenticated ? (
              <AdminLayout
                activeTab={activeTab}
                onSelectTab={setActiveTab}
                theme={theme}
                onToggleTheme={handleToggleTheme}
                onLogout={handleLogout}
                adminUser={adminUser}
              >
                {activeTab === 'Dashboard' && <Dashboard />}
                {activeTab === 'Users' && <Users />}
                {activeTab === 'SocialMediaData' && <SocialData />}
                {activeTab === 'TrendManagement' && <Trends />}
                {activeTab === 'Predictions' && <Predictions />}
                {activeTab === 'Reports' && <Reports />}
                {activeTab === 'Settings' && <Settings />}
              </AdminLayout>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
