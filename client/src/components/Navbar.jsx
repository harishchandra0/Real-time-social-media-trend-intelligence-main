import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { TrendingUp, Menu, X, User, LogOut, Sparkles } from 'lucide-react';

export default function Navbar({ user, onOpenAuth, onLogout }) {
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
          {user ? (
            <div className="nav-user-group">
              <span className="nav-user-pill">
                <User size={14} />
                <span>{user.name}</span>
              </span>
              <button
                type="button"
                className="btn btn-outline nav-action-btn"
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
                className="btn btn-outline nav-action-btn"
                onClick={onOpenAuth}
              >
                Sign In
              </button>
              <Link
                to="/predict"
                className="btn btn-brand nav-action-btn"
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
