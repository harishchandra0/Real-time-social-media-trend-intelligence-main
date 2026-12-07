import React from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.85rem' }}>
              <div className="logo-mark" style={{ width: 34, height: 34 }}>
                <TrendingUp size={18} />
              </div>
              <span style={{ color: '#ffffff', fontWeight: 800, fontSize: '1.05rem' }}>TrendPulse AI</span>
            </div>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8', maxWidth: 300 }}>
              Real-time social media trend intelligence, NLP sentiment classification, and time-series hashtag
              forecasting for creators, marketers, and analysts.
            </p>
          </div>

          <div>
            <div className="footer-heading">Platform</div>
            <div className="footer-links">
              <Link to="/">Home</Link>
              <Link to="/trends">Explore Trends</Link>
              <Link to="/predict">AI Forecaster</Link>
              <Link to="/analytics">Sentiment Insights</Link>
            </div>
          </div>

          <div>
            <div className="footer-heading">Data Tools</div>
            <div className="footer-links">
              <Link to="/upload">CSV Dataset Upload</Link>
              <Link to="/predict?tag=%23AI">#AI Forecast</Link>
              <Link to="/predict?tag=%23Cricket">#Cricket Forecast</Link>
              <Link to="/predict?tag=%23Technology">#Technology Forecast</Link>
            </div>
          </div>

          <div>
            <div className="footer-heading">Capabilities</div>
            <div className="footer-links">
              <span>RoBERTa Sentiment Engine</span>
              <span>7–30 Day Velocity Curves</span>
              <span>Multi-Platform CSV Parser</span>
              <span>MongoDB &amp; Express API</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 TrendPulse AI — Social Trend Predictor. All rights reserved.</span>
          <span>Built with React, Recharts, Express &amp; MongoDB</span>
        </div>
      </div>
    </footer>
  );
}
