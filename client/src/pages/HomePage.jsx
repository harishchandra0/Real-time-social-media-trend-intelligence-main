import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Sparkles,
  Search,
  ArrowRight,
  Flame,
  LineChart,
  BrainCircuit,
  UploadCloud,
  Users,
  Megaphone,
  BarChart2
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { clientApi } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function HomePage() {
  const [overview, setOverview] = useState(null);
  const [trends, setTrends] = useState([]);
  const [engagement, setEngagement] = useState([]);
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    Promise.all([
      clientApi.getOverview(),
      clientApi.getTrends(),
      clientApi.getEngagement()
    ]).then(([ov, tr, eng]) => {
      if (!mounted) return;
      setOverview(ov);
      setTrends(tr);
      setEngagement(eng);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleQuickForecast = async (e) => {
    e.preventDefault();
    const q = quickQuery.trim() || '#AI';
    await clientApi.logSearch(q);
    navigate(`/predict?tag=${encodeURIComponent(q.startsWith('#') ? q : `#${q}`)}`);
  };

  return (
    <>
      {/* 1. Public Website Hero Section */}
      <section className="hero-section">
        <div className="site-container hero-split">
          <div>
            <div className="hero-pill">
              <Sparkles size={14} />
              <span>AI-Powered Social Media Intelligence</span>
            </div>
            <h1 className="hero-h1">
              Spot Tomorrow&apos;s <span className="hero-highlight">Viral Trends</span> Before Everyone Else
            </h1>
            <p className="hero-lead">
              TrendPulse AI analyzes thousands of social conversations, classifies audience sentiment with NLP, and
              forecasts hashtag growth 7 to 30 days ahead—built for creators, brands, and researchers.
            </p>

            <form className="hero-search-bar" onSubmit={handleQuickForecast}>
              <Search size={18} style={{ color: '#64748b', marginLeft: '0.5rem' }} />
              <input
                type="text"
                className="hero-search-input"
                placeholder="Try a hashtag like #AI, #Cricket, or #Technology..."
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
              />
              <button type="submit" className="btn btn-brand">
                <span>Predict Growth</span>
                <ArrowRight size={15} />
              </button>
            </form>

            <div className="hero-actions">
              <Link to="/trends" className="btn btn-dark">
                Explore Live Trends
              </Link>
              <Link to="/upload" className="btn btn-outline">
                <UploadCloud size={16} />
                <span>Analyze Your CSV</span>
              </Link>
            </div>
          </div>

          {/* Interactive Browser Product Showcase */}
          <div className="showcase-window">
            <div className="window-topbar">
              <div className="window-dots">
                <span className="window-dot" style={{ background: '#f43f5e' }} />
                <span className="window-dot" style={{ background: '#f59e0b' }} />
                <span className="window-dot" style={{ background: '#10b981' }} />
              </div>
              <span style={{ fontSize: '0.76rem', fontWeight: 700, color: '#64748b' }}>
                Live Hashtag Momentum
              </span>
            </div>

            <div className="window-body">
              {trends.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="showcase-tag-row"
                  onClick={() => navigate(`/predict?tag=${encodeURIComponent(t.hashtag)}`)}
                >
                  <div>
                    <div style={{ fontWeight: 800, color: '#0f172a', fontSize: '0.96rem' }}>{t.hashtag}</div>
                    <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                      {t.category} • {Number(t.posts).toLocaleString()} mentions
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span style={{ fontWeight: 800, color: '#16a34a', fontSize: '0.9rem' }}>{t.growth}</span>
                    <StatusBadge status={t.status} statusType={t.statusType} />
                  </div>
                </div>
              ))}

              <div style={{ marginTop: '0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.78rem', color: '#64748b' }}>Click any hashtag for a 7-day forecast</span>
                <Link to="/trends" style={{ fontSize: '0.82rem', fontWeight: 700, color: '#4f46e5' }}>
                  See all trends →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Trust Metrics Strip */}
      <section className="stats-strip">
        <div className="site-container stats-strip-grid">
          <div>
            <div className="strip-val">{(overview?.totalPosts ?? 12540).toLocaleString()}+</div>
            <div className="strip-label">Social Posts Analyzed</div>
          </div>
          <div>
            <div className="strip-val">{overview?.predictionAccuracy ?? 87}%</div>
            <div className="strip-label">Forecast Model Accuracy</div>
          </div>
          <div>
            <div className="strip-val">{overview?.positiveSentiment ?? 68}%</div>
            <div className="strip-label">Positive Sentiment Ratio</div>
          </div>
          <div>
            <div className="strip-val">{overview?.trendingTopics ?? trends.length}+</div>
            <div className="strip-label">Active Rising Topics</div>
          </div>
        </div>
      </section>

      {/* 3. Product Capabilities / Features Section */}
      <section className="site-section">
        <div className="site-container">
          <div className="section-heading-center">
            <span className="section-kicker">Why TrendPulse AI</span>
            <h2 className="section-h2">Everything you need to understand social momentum</h2>
            <p className="section-p">
              From raw CSV feeds to clear visual trend trajectories, turn noisy social data into actionable decisions.
            </p>
          </div>

          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
                <Flame size={22} />
              </div>
              <h3 className="feature-title">Live Hashtag Radar</h3>
              <p className="feature-text">
                Track top rising hashtags across Technology, Sports, and Entertainment with real-time velocity rankings.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon" style={{ background: '#ecfeff', color: '#0284c7' }}>
                <LineChart size={22} />
              </div>
              <h3 className="feature-title">AI Time-Series Forecast</h3>
              <p className="feature-text">
                Generate 7, 14, 21, or 30-day growth projections with confidence scores and visual trajectory curves.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}>
                <BrainCircuit size={22} />
              </div>
              <h3 className="feature-title">NLP Sentiment Engine</h3>
              <p className="feature-text">
                Classify audience reactions into Positive, Negative, and Neutral sentiment using RoBERTa NLP models.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon" style={{ background: '#fff1f2', color: '#e11d48' }}>
                <UploadCloud size={22} />
              </div>
              <h3 className="feature-title">1-Click CSV Ingestion</h3>
              <p className="feature-text">
                Upload your own social post dataset and immediately extract hashtags, engagement scores, and trends.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. How It Works Section */}
      <section className="site-section alt">
        <div className="site-container">
          <div className="section-heading-center">
            <span className="section-kicker">How It Works</span>
            <h2 className="section-h2">From raw posts to trend forecasts in 3 simple steps</h2>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-num">1</div>
              <h3 className="feature-title">Search or Upload Data</h3>
              <p className="feature-text">
                Pick any trending hashtag or upload a CSV file containing posts, likes, comments, shares, and platforms.
              </p>
            </div>
            <div className="step-card">
              <div className="step-num">2</div>
              <h3 className="feature-title">AI Sentiment &amp; Velocity Scoring</h3>
              <p className="feature-text">
                Our backend calculates engagement momentum and classifies post sentiment polarity automatically.
              </p>
            </div>
            <div className="step-card">
              <div className="step-num">3</div>
              <h3 className="feature-title">Explore Interactive Forecasts</h3>
              <p className="feature-text">
                View clean day-by-day growth curves and confidence metrics to plan campaigns or content ahead of time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Live Engagement Preview Section */}
      <section className="site-section">
        <div className="site-container">
          <div className="two-col-grid" style={{ alignItems: 'center' }}>
            <div>
              <span className="section-kicker">Live Weekly Pulse</span>
              <h2 className="section-h2" style={{ marginBottom: '0.85rem' }}>
                See how audience engagement evolves day by day
              </h2>
              <p className="section-p" style={{ marginBottom: '1.5rem' }}>
                Monitor weekly spikes in likes, posts, and comments across monitored social feeds, then dive deeper into
                full sentiment analytics whenever you need.
              </p>
              <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
                <Link to="/analytics" className="btn btn-brand">
                  Open Sentiment Insights
                </Link>
                <Link to="/predict" className="btn btn-outline">
                  Launch AI Forecaster
                </Link>
              </div>
            </div>

            <div className="card">
              <div className="section-header">
                <div>
                  <div className="section-title">Weekly Engagement Momentum</div>
                  <div className="section-subtitle">Mon–Sun social likes &amp; post activity</div>
                </div>
              </div>
              <div style={{ width: '100%', height: 250 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={engagement}>
                    <defs>
                      <linearGradient id="brandFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="likes" stroke="#4f46e5" strokeWidth={2.5} fill="url(#brandFill)" name="Likes" />
                    <Area type="monotone" dataKey="posts" stroke="#0ea5e9" strokeWidth={2} fillOpacity={0} name="Posts" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Who It's For */}
      <section className="site-section alt">
        <div className="site-container">
          <div className="section-heading-center">
            <span className="section-kicker">Built For Every Team</span>
            <h2 className="section-h2">Designed for creators, marketers, and analysts</h2>
          </div>

          <div className="usecase-grid">
            <div className="feature-card">
              <div className="feature-icon" style={{ background: '#eef2ff', color: '#4f46e5' }}>
                <Users size={21} />
              </div>
              <h3 className="feature-title">Content Creators</h3>
              <p className="feature-text">
                Discover rising hashtags early so your videos and posts ride the wave before saturation.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon" style={{ background: '#ecfeff', color: '#0284c7' }}>
                <Megaphone size={21} />
              </div>
              <h3 className="feature-title">Brand &amp; Growth Teams</h3>
              <p className="feature-text">
                Track public sentiment around launches and campaigns with instant positive/negative breakdowns.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon" style={{ background: '#f0fdf4', color: '#16a34a' }}>
                <BarChart2 size={21} />
              </div>
              <h3 className="feature-title">Researchers &amp; Analysts</h3>
              <p className="feature-text">
                Ingest custom CSV exports and inspect statistical growth projections in seconds.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Bottom CTA Banner */}
      <section className="site-section">
        <div className="site-container">
          <div className="cta-banner">
            <div>
              <h2 style={{ fontSize: 'clamp(1.5rem, 2.5vw, 2rem)', fontWeight: 800, marginBottom: '0.45rem' }}>
                Ready to forecast your next viral topic?
              </h2>
              <p style={{ color: '#cbd5e1', maxWidth: 540 }}>
                Run an instant hashtag prediction or upload your own CSV social dataset right now—no setup required.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
              <Link to="/predict" className="btn" style={{ background: '#ffffff', color: '#0f172a' }}>
                Start Forecasting
              </Link>
              <Link to="/upload" className="btn" style={{ background: 'rgba(255,255,255,0.14)', color: '#ffffff', border: '1px solid rgba(255,255,255,0.28)' }}>
                Upload Dataset
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
