import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, Mail, Lock, Eye, EyeOff, AlertCircle, ShieldCheck } from 'lucide-react';
import { adminApiService } from '../services/api';

export default function AdminLogin({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await adminApiService.login(email.trim(), password);
      if (res && res.success) {
        if (onLoginSuccess) {
          onLoginSuccess(res.adminUser);
        }
        navigate('/');
      } else {
        setError('Invalid email or password.');
      }
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setEmail('admin@trendpredictor.com');
    setPassword('admin123');
    setError('');
  };

  return (
    <div className="admin-login-page-wrapper">
      <div className="admin-login-card">
        {/* Subtle Analytics/Dashboard Icon Above Form */}
        <div className="alc-icon-header">
          <div className="alc-icon-box">
            <BarChart3 size={28} className="text-navy" />
          </div>
        </div>

        {/* Card Title & Subtitle */}
        <div className="alc-title-block">
          <h2 className="alc-main-title">Admin Login</h2>
          <p className="alc-subtitle">Sign in to access the Social Trend Predictor Admin Panel</p>
        </div>

        {/* Error Alert Message */}
        {error && (
          <div className="alc-error-alert">
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="alc-form">
          {/* Email Address Field */}
          <div className="alc-input-group">
            <label className="alc-label">Email Address</label>
            <div className="alc-input-wrapper">
              <Mail size={18} className="alc-field-icon" />
              <input
                type="email"
                className="alc-input-field"
                placeholder="admin@trendpredictor.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password Field */}
          <div className="alc-input-group">
            <label className="alc-label">Password</label>
            <div className="alc-input-wrapper">
              <Lock size={18} className="alc-field-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                className="alc-input-field password-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="alc-eye-btn"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Remember Me & Forgot Password Row */}
          <div className="alc-options-row">
            <label className="alc-checkbox-label">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember Me</span>
            </label>
            <a href="#forgot" onClick={(e) => e.preventDefault()} className="alc-forgot-link">
              Forgot Password?
            </a>
          </div>

          {/* Dark Navy Blue Button */}
          <button type="submit" className="btn-admin-submit" disabled={loading}>
            {loading ? 'Authenticating...' : 'Login to Admin Panel'}
          </button>
        </form>

        {/* 1-Click Demo Shortcut */}
        <div className="alc-demo-shortcut font-mono">
          <button type="button" className="btn-demo-fill" onClick={handleFillDemo}>
            <ShieldCheck size={14} />
            <span>Fill Demo Credentials (admin@trendpredictor.com)</span>
          </button>
        </div>

        {/* Footer Text Below Form */}
        <div className="alc-card-footer font-main">
          <p className="alc-brand-name">Social Trend Predictor</p>
          <p className="alc-brand-portal">Administration Portal</p>
        </div>
      </div>

      <style>{`
        .admin-login-page-wrapper {
          min-height: 100vh;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          background-color: #f8fafc; /* Light Gray Background */
          padding: 1.5rem;
        }

        [data-theme='dark'] .admin-login-page-wrapper {
          background-color: #0f172a;
        }

        .admin-login-card {
          background-color: #ffffff; /* White Card Surface */
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          max-width: 440px;
          width: 100%;
          padding: 2.25rem 2rem;
          box-shadow: 0 10px 25px -5px rgba(15, 41, 66, 0.08), 0 8px 10px -6px rgba(15, 41, 66, 0.04);
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        [data-theme='dark'] .admin-login-card {
          background-color: #1e293b;
          border-color: #334155;
        }

        .alc-icon-header {
          margin-bottom: 1rem;
        }

        .alc-icon-box {
          width: 52px;
          height: 52px;
          border-radius: 12px;
          background: #f1f5f9;
          border: 1px solid #e2e8f0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #0f2942; /* Dark Navy Blue */
        }

        [data-theme='dark'] .alc-icon-box {
          background: #0f172a;
          border-color: #334155;
          color: #38bdf8;
        }

        .alc-title-block {
          text-align: center;
          margin-bottom: 1.5rem;
        }

        .alc-main-title {
          font-size: 1.5rem;
          font-weight: 800;
          color: #0f2942; /* Dark Navy Blue */
          line-height: 1.2;
          margin-bottom: 0.35rem;
        }

        [data-theme='dark'] .alc-main-title {
          color: #f8fafc;
        }

        .alc-subtitle {
          font-size: 0.85rem;
          color: #64748b;
          line-height: 1.4;
        }

        [data-theme='dark'] .alc-subtitle {
          color: #94a3b8;
        }

        .alc-error-alert {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(220, 38, 38, 0.1);
          border: 1px solid rgba(220, 38, 38, 0.3);
          color: #dc2626;
          padding: 0.65rem 0.85rem;
          border-radius: 6px;
          font-size: 0.85rem;
          font-weight: 600;
          margin-bottom: 1.25rem;
        }

        .alc-form {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 1.1rem;
        }

        .alc-input-group {
          display: flex;
          flex-direction: column;
          gap: 0.4rem;
        }

        .alc-label {
          font-size: 0.82rem;
          font-weight: 700;
          color: #334155;
        }

        [data-theme='dark'] .alc-label {
          color: #cbd5e1;
        }

        .alc-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .alc-field-icon {
          position: absolute;
          left: 0.85rem;
          color: #64748b;
        }

        .alc-input-field {
          width: 100%;
          padding: 0.7rem 0.9rem 0.7rem 2.5rem;
          background-color: #f8fafc;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          font-size: 0.9rem;
          color: #0f2942;
          outline: none;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
          font-family: inherit;
        }

        .alc-input-field.password-input {
          padding-right: 2.5rem;
        }

        [data-theme='dark'] .alc-input-field {
          background-color: #0f172a;
          border-color: #334155;
          color: #f8fafc;
        }

        .alc-input-field:focus {
          border-color: #0f2942;
          box-shadow: 0 0 0 3px rgba(15, 41, 66, 0.15);
        }

        .alc-eye-btn {
          position: absolute;
          right: 0.75rem;
          background: transparent;
          border: none;
          color: #64748b;
          cursor: pointer;
          padding: 0.2rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .alc-eye-btn:hover {
          color: #0f2942;
        }

        .alc-options-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 0.82rem;
          margin-top: 0.2rem;
        }

        .alc-checkbox-label {
          display: flex;
          align-items: center;
          gap: 0.45rem;
          color: #475569;
          cursor: pointer;
          user-select: none;
        }

        [data-theme='dark'] .alc-checkbox-label {
          color: #cbd5e1;
        }

        .alc-forgot-link {
          color: #0f2942;
          font-weight: 700;
          text-decoration: none;
        }

        [data-theme='dark'] .alc-forgot-link {
          color: #38bdf8;
        }

        .alc-forgot-link:hover {
          text-decoration: underline;
        }

        .btn-admin-submit {
          width: 100%;
          padding: 0.8rem;
          background-color: #0f2942; /* Dark Navy Blue Primary */
          color: #ffffff;
          border: none;
          border-radius: 6px;
          font-weight: 700;
          font-size: 0.92rem;
          cursor: pointer;
          transition: background-color 0.15s ease;
          margin-top: 0.5rem;
          font-family: inherit;
        }

        .btn-admin-submit:hover {
          background-color: #1e3a8a;
        }

        .alc-demo-shortcut {
          width: 100%;
          margin-top: 1.25rem;
          padding-top: 1rem;
          border-top: 1px dashed #cbd5e1;
        }

        [data-theme='dark'] .alc-demo-shortcut {
          border-top-color: #334155;
        }

        .btn-demo-fill {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.4rem;
          background: #f1f5f9;
          border: 1px solid #cbd5e1;
          color: #0f2942;
          padding: 0.45rem 0.75rem;
          border-radius: 6px;
          font-size: 0.76rem;
          font-weight: 700;
          cursor: pointer;
        }

        [data-theme='dark'] .btn-demo-fill {
          background: #0f172a;
          border-color: #334155;
          color: #38bdf8;
        }

        .alc-card-footer {
          margin-top: 1.5rem;
          text-align: center;
          border-top: 1px solid #f1f5f9;
          padding-top: 1rem;
          width: 100%;
        }

        [data-theme='dark'] .alc-card-footer {
          border-top-color: #334155;
        }

        .alc-brand-name {
          font-size: 0.88rem;
          font-weight: 800;
          color: #0f2942;
        }

        [data-theme='dark'] .alc-brand-name {
          color: #f8fafc;
        }

        .alc-brand-portal {
          font-size: 0.75rem;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
      `}</style>
    </div>
  );
}
