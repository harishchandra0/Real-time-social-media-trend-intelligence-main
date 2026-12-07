import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { TrendingUp, Menu, X, User, LogOut, Sparkles } from 'lucide-react';

export default function Navbar({ backendOnline, user, onOpenAuth, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Home', end: true },
    { to: '/trends', label: 'Explore Trends' },
    { to: '/predict', label: 'AI Forecaster' },
    { to: '/analytics', label: 'Sentiment Insights' },
    { to: '/upload', label: 'Upload Dataset' }
  ];

  return (
    <header className="site-header">
      <div className="site-container header-inner">
        <Link to="/" className="site-logo" onClick={() => setMobileOpen(false)}>
          <div className="logo-mark">
            <TrendingUp size={20} />
          </div>
          <div>
            <div className="logo-name">TrendPulse AI</div>
            <div className="logo-tag">Social Trend Predictor</div>
          </div>
        </Link>

        <nav className={`site-nav ${mobileOpen ? 'open' : ''}`}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `site-nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="header-cta">
          <div className={`live-chip ${backendOnline ? '' : 'offline'}`}>
            <span className="live-dot" />
            <span>{backendOnline ? 'Live Engine' : 'Demo Mode'}</span>
          </div>

          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                  padding: '0.4rem 0.75rem',
                  background: '#f1f5f9',
                  borderRadius: '999px'
                }}
              >
                <User size={14} />
                {user.name}
              </span>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}
                onClick={onLogout}
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '0.5rem 0.95rem', fontSize: '0.85rem' }}
                onClick={onOpenAuth}
              >
                Sign In
              </button>
              <Link
                to="/predict"
                className="btn btn-brand"
                style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
              >
                <Sparkles size={14} />
                <span>Try Forecast</span>
              </Link>
            </>
          )}

          <button
            type="button"
            className="mobile-toggle"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}
