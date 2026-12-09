import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Sparkles, TrendingUp, Gauge, CalendarDays, Activity } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { clientApi } from '../services/api';
import StatusBadge from '../components/StatusBadge';

const PRESET_TAGS = [
  '#AI',
  '#Cricket',
  '#Technology',
  '#Python',
  '#Robotics',
  '#Gaming',
  '#Movies',
  '#Music',
  '#Fitness',
  '#Startups',
  '#Space',
  '#Travel'
];
const HORIZONS = [7, 14, 21, 30];

export default function ForecastPage() {
  const [searchParams] = useSearchParams();
  const initialTag = searchParams.get('tag') || '#AI';

  const [hashtag, setHashtag] = useState(initialTag);
  const [forecastDays, setForecastDays] = useState(7);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runForecast = async (tagToRun = hashtag, daysToRun = forecastDays) => {
    setLoading(true);
    try {
      const data = await clientApi.predictTrend({
        hashtag: tagToRun.trim() || '#AI',
        forecastDays: daysToRun
      });
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setHashtag(initialTag);
    runForecast(initialTag, forecastDays);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTag]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runForecast(hashtag, forecastDays);
  };

  return (
    <div className="site-container subpage-wrap">
      <div className="page-header">
        <h1 className="page-title">AI Trend Forecaster</h1>
        <p className="page-desc">
          Predict future hashtag growth velocity and audience momentum over a 7 to 30-day window
        </p>
      </div>

      <div className="two-col-grid" style={{ gridTemplateColumns: '1fr 2fr', alignItems: 'start' }}>
        <div className="card">
          <h2 className="section-title" style={{ marginBottom: '0.9rem' }}>Configure Forecast</h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Hashtag or Topic
              </label>
              <input
                type="text"
                className="input-control"
                value={hashtag}
                onChange={(e) => setHashtag(e.target.value)}
                placeholder="#AI"
                required
              />
              <div className="chip-row" style={{ marginTop: '0.6rem' }}>
                {PRESET_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    className={`chip-btn ${hashtag.toLowerCase() === tag.toLowerCase() ? 'active' : ''}`}
                    onClick={() => {
                      setHashtag(tag);
                      runForecast(tag, forecastDays);
                    }}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                Forecast Horizon
              </label>
              <div className="chip-row">
                {HORIZONS.map((days) => (
                  <button
                    key={days}
                    type="button"
                    className={`chip-btn ${forecastDays === days ? 'active' : ''}`}
                    onClick={() => {
                      setForecastDays(days);
                      runForecast(hashtag, days);
                    }}
                  >
                    {days} Days
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn btn-brand" disabled={loading}>
              <Sparkles size={16} />
              <span>{loading ? 'Running Model...' : 'Generate Forecast'}</span>
            </button>
          </form>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {result && (
            <>
              <div className="kpi-grid" style={{ marginBottom: 0 }}>
                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="kpi-label">Predicted Growth</span>
                    <TrendingUp size={17} color="#16a34a" />
                  </div>
                  <div className="kpi-value" style={{ color: '#16a34a', fontSize: '1.5rem' }}>
                    {result.predictedGrowth}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Current: {result.currentGrowth}</div>
                </div>

                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="kpi-label">Confidence</span>
                    <Gauge size={17} color="#4f46e5" />
                  </div>
                  <div className="kpi-value" style={{ fontSize: '1.5rem' }}>{result.confidencePct}%</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Statistical fit</div>
                </div>

                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="kpi-label">Window</span>
                    <CalendarDays size={17} color="#0ea5e9" />
                  </div>
                  <div className="kpi-value" style={{ fontSize: '1.5rem' }}>{result.forecastDays}d</div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{result.currentPosts} posts</div>
                </div>

                <div className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.45rem' }}>
                    <span className="kpi-label">Trajectory</span>
                    <Activity size={17} color="#f59e0b" />
                  </div>
                  <StatusBadge status={result.predictionStatus} />
                  <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.4rem' }}>{result.hashtag}</div>
                </div>
              </div>

              <div className="card">
                <div className="section-header">
                  <div>
                    <h2 className="section-title">
                      {result.hashtag} — {result.forecastDays}-Day Growth Curve
                    </h2>
                    <p className="section-subtitle">Baseline daily volume vs projected trend trajectory</p>
                  </div>
                </div>
                <div style={{ width: '100%', height: 320 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={result.chartData || result.forecastData || []}>
                      <defs>
                        <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                      <Tooltip />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="forecast"
                        stroke="#4f46e5"
                        strokeWidth={2.5}
                        fill="url(#forecastGrad)"
                        name="Forecasted Posts"
                      />
                      <Area
                        type="monotone"
                        dataKey="posts"
                        stroke="#0ea5e9"
                        strokeWidth={2}
                        fillOpacity={0}
                        name="Baseline Posts"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
