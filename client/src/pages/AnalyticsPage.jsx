import React, { useEffect, useState } from 'react';
import { Smile, Frown, Meh, BarChart3 } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { clientApi } from '../services/api';

const COLORS = ['#10b981', '#f43f5e', '#0ea5e9'];

export default function AnalyticsPage() {
  const [sentiment, setSentiment] = useState(null);
  const [engagement, setEngagement] = useState([]);

  useEffect(() => {
    let mounted = true;
    Promise.all([clientApi.getSentiment(), clientApi.getEngagement()]).then(([sent, eng]) => {
      if (!mounted) return;
      setSentiment(sent);
      setEngagement(eng);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const pieData = sentiment
    ? [
        { name: 'Positive', value: sentiment.positive ?? 8527 },
        { name: 'Negative', value: sentiment.negative ?? 2257 },
        { name: 'Neutral', value: sentiment.neutral ?? 1756 }
      ]
    : [];

  return (
    <div className="site-container subpage-wrap">
      <div className="page-header">
        <h1 className="page-title">Sentiment &amp; Engagement Insights</h1>
        <p className="page-desc">
          Audience polarity classification and daily engagement activity across monitored channels
        </p>
      </div>

      <section className="kpi-grid">
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-label">Total Classified</span>
            <BarChart3 size={18} color="#4f46e5" />
          </div>
          <div className="kpi-value">{Number(sentiment?.totalPosts ?? 12540).toLocaleString()}</div>
          <div style={{ fontSize: '0.78rem', color: '#64748b' }}>Posts analyzed</div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-label">Positive</span>
            <Smile size={18} color="#10b981" />
          </div>
          <div className="kpi-value" style={{ color: '#10b981' }}>{sentiment?.positivePercentage ?? 68}%</div>
          <div style={{ fontSize: '0.78rem', color: '#15803d', fontWeight: 600 }}>
            {Number(sentiment?.positive ?? 8527).toLocaleString()} posts
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-label">Negative</span>
            <Frown size={18} color="#f43f5e" />
          </div>
          <div className="kpi-value" style={{ color: '#f43f5e' }}>{sentiment?.negativePercentage ?? 18}%</div>
          <div style={{ fontSize: '0.78rem', color: '#be123c', fontWeight: 600 }}>
            {Number(sentiment?.negative ?? 2257).toLocaleString()} posts
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="kpi-label">Neutral</span>
            <Meh size={18} color="#0ea5e9" />
          </div>
          <div className="kpi-value" style={{ color: '#0ea5e9' }}>{sentiment?.neutralPercentage ?? 14}%</div>
          <div style={{ fontSize: '0.78rem', color: '#0369a1', fontWeight: 600 }}>
            {Number(sentiment?.neutral ?? 1756).toLocaleString()} posts
          </div>
        </div>
      </section>

      <section className="two-col-grid">
        <div className="card">
          <div className="section-header">
            <div>
              <h2 className="section-title">Daily Engagement Breakdown</h2>
              <p className="section-subtitle">Likes, Posts, and Comments from Monday to Sunday</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={engagement}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748b' }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="likes" fill="#4f46e5" name="Likes" radius={[5, 5, 0, 0]} />
                <Bar dataKey="posts" fill="#10b981" name="Posts" radius={[5, 5, 0, 0]} />
                <Bar dataKey="comments" fill="#0ea5e9" name="Comments" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="section-header">
            <div>
              <h2 className="section-title">Sentiment Polarity Share</h2>
              <p className="section-subtitle">RoBERTa NLP classification ratio</p>
            </div>
          </div>
          <div style={{ width: '100%', height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={62} outerRadius={95} paddingAngle={4}>
                  {pieData.map((entry, idx) => (
                    <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}
