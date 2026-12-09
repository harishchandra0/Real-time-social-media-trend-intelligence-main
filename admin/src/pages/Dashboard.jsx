import React, { useState, useEffect } from 'react';
import { Users, Database, TrendingUp, Sliders, Activity, Clock, FileText, Tag, Cpu, CheckCircle2 } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import AdminStatCard from '../components/AdminStatCard';
import { adminApiService } from '../services/api';

export default function Dashboard() {
  const [timeRange, setTimeRange] = useState('7days');
  const [adminStats, setAdminStats] = useState({
    totalUsers: 1250,
    totalPosts: 12540,
    activeTrends: 100000,
    totalPredictions: 856,
    recentActivities: []
  });
  const [topTrends, setTopTrends] = useState([]);
  const [activityChartData, setActivityChartData] = useState([
    { day: 'Monday', posts: 1200 },
    { day: 'Tuesday', posts: 1500 },
    { day: 'Wednesday', posts: 1800 },
    { day: 'Thursday', posts: 1600 },
    { day: 'Friday', posts: 2200 },
    { day: 'Saturday', posts: 2800 },
    { day: 'Sunday', posts: 3200 }
  ]);
  const [sentimentData, setSentimentData] = useState({
    totalPosts: 12540,
    positive: 8527,
    negative: 2257,
    neutral: 1756,
    positivePercentage: 68,
    negativePercentage: 18,
    neutralPercentage: 14
  });

  useEffect(() => {
    adminApiService.getSentimentAnalytics().then((data) => {
      if (data && data.totalPosts) setSentimentData(data);
    });
    adminApiService.getAdminStats().then((data) => {
      if (data) setAdminStats((prev) => ({ ...prev, ...data }));
    });
    adminApiService.getTrends(6).then((list) => {
      if (Array.isArray(list) && list.length > 0) {
        setTopTrends(list.slice(0, 6));
      }
    });
    adminApiService.getEngagement().then((eng) => {
      if (Array.isArray(eng) && eng.length > 0) {
        setActivityChartData(eng.map((e) => ({ day: e.date, posts: e.posts, likes: e.likes })));
      }
    });
  }, []);

  // 1. Four Statistic Cards
  const stats = [
    { title: 'Total Users', value: (adminStats.totalUsers || 1250).toLocaleString(), icon: Users, description: 'Active registered accounts', badgeText: '+12%', badgeColor: 'emerald' },
    { title: 'Total Social Media Posts', value: (adminStats.totalPosts || sentimentData.totalPosts || 12540).toLocaleString(), icon: Database, description: 'MongoDB Atlas indexed mentions', badgeText: '+18.4%', badgeColor: 'emerald' },
    { title: 'Active Trends', value: (adminStats.activeTrends || 100000).toLocaleString(), icon: TrendingUp, description: 'Tracked ranked hashtags in DB', badgeText: 'Live', badgeColor: 'navy' },
    { title: 'Total Predictions', value: (adminStats.totalPredictions || 856).toLocaleString(), icon: Sliders, description: 'Generated AI forecast models', badgeText: '+8%', badgeColor: 'purple' }
  ];

  // 3. Recent Trending Topics Table Data (from live MongoDB / 100,000 dataset)
  const recentTrendingTopics = topTrends.length > 0
    ? topTrends.map((t) => ({
        trend: t.category || 'General',
        hashtag: t.hashtag,
        status: t.status || 'Increasing',
        statusType: t.statusType || 'increasing',
        posts: typeof t.posts === 'number' ? t.posts.toLocaleString() : t.posts
      }))
    : [
        { trend: 'Culture', hashtag: '#celebrationsgramvibes', status: 'Highly Trending', statusType: 'viral', posts: '78,715,010' },
        { trend: 'Technology', hashtag: '#ai', status: 'Highly Trending', statusType: 'viral', posts: '2,076,352' }
      ];

  // 4. Recent Activities Timeline Data
  const recentActivities = (adminStats.recentActivities && adminStats.recentActivities.length > 0)
    ? adminStats.recentActivities.map((act) => ({
        ...act,
        icon: act.color === 'green' ? CheckCircle2 : act.color === 'navy' ? TrendingUp : Cpu
      }))
    : [
        { title: '100,000 Hashtags Seeded', desc: 'All 100,000 ranked hashtags active in MongoDB Atlas', time: 'Just now', icon: CheckCircle2, color: 'green' },
        { title: 'Hugging Face AI sentiment computed', desc: 'roberta-base-sentiment classified posts', time: '2 minutes ago', icon: Cpu, color: 'blue' },
        { title: 'New dataset uploaded', desc: 'instagram_dummy_new_100000.xlsx indexed in MongoDB', time: '5 minutes ago', icon: FileText, color: 'blue' },
        { title: 'Trend analysis completed', desc: '24h growth velocity & status scoring finished', time: '1 hour ago', icon: TrendingUp, color: 'navy' }
      ];

  return (
    <div className="dashboard-content-page fade-in">
      {/* 4 Statistic Cards Grid */}
      <div className="dash-stats-grid">
        {stats.map((st, i) => (
          <AdminStatCard key={i} {...st} />
        ))}
      </div>

      {/* Hugging Face AI Sentiment Classification Overview Card */}
      <div className="dash-card section-card" style={{ borderLeft: '4px solid #10b981' }}>
        <div className="card-header-row">
          <div className="chr-title-group">
            <Cpu size={22} className="text-navy" />
            <div className="chr-text-block">
              <h3 className="chr-title">Hugging Face AI Sentiment Analytics</h3>
              <p className="chr-desc">RoBERTa Model classification summary for ingested social media feeds</p>
            </div>
          </div>
          <span className="font-mono text-navy font-bold" style={{ fontSize: '0.8rem', background: 'rgba(16, 185, 129, 0.12)', padding: '0.25rem 0.65rem', borderRadius: '12px', color: '#10b981' }}>
            <CheckCircle2 size={13} style={{ display: 'inline', marginRight: '4px' }} />
            Model: roberta-base-sentiment-latest
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem', marginTop: '1rem' }}>
          {/* Positive Sentiment */}
          <div style={{ padding: '1rem', background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#166534' }}>Positive Sentiment</span>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#15803d', margin: '0.2rem 0' }}>
              {sentimentData.positivePercentage}%
            </div>
            <span style={{ fontSize: '0.75rem', color: '#166534', fontFamily: 'monospace' }}>
              {sentimentData.positive ? sentimentData.positive.toLocaleString() : '8,527'} Posts
            </span>
          </div>

          {/* Neutral Sentiment */}
          <div style={{ padding: '1rem', background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '8px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#92400e' }}>Neutral Sentiment</span>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#b45309', margin: '0.2rem 0' }}>
              {sentimentData.neutralPercentage}%
            </div>
            <span style={{ fontSize: '0.75rem', color: '#92400e', fontFamily: 'monospace' }}>
              {sentimentData.neutral ? sentimentData.neutral.toLocaleString() : '1,756'} Posts
            </span>
          </div>

          {/* Negative Sentiment */}
          <div style={{ padding: '1rem', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '8px' }}>
            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#991b1b' }}>Negative Sentiment</span>
            <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#b91c1c', margin: '0.2rem 0' }}>
              {sentimentData.negativePercentage}%
            </div>
            <span style={{ fontSize: '0.75rem', color: '#991b1b', fontFamily: 'monospace' }}>
              {sentimentData.negative ? sentimentData.negative.toLocaleString() : '2,257'} Posts
            </span>
          </div>
        </div>
      </div>

      {/* Social Media Activity Chart Section inside White Card */}
      <div className="dash-card section-card">
        <div className="card-header-row">
          <div className="chr-title-group">
            <Activity size={22} className="text-navy" />
            <div className="chr-text-block">
              <h3 className="chr-title">Social Media Activity</h3>
              <p className="chr-desc">Daily social media post volume over the last 7 days</p>
            </div>
          </div>

          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="chr-time-select"
          >
            <option value="7days">Last 7 Days</option>
            <option value="30days">Last 30 Days</option>
          </select>
        </div>

        <div className="chart-wrapper">
          <ResponsiveContainer width="100%" height={290}>
            <LineChart data={activityChartData} margin={{ top: 15, right: 25, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="day" stroke="#64748b" tick={{ fontSize: 12, fontWeight: 600 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 12, fontWeight: 600 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0f2942',
                  borderRadius: '8px',
                  color: '#ffffff',
                  border: 'none',
                  boxShadow: '0 10px 20px rgba(0,0,0,0.15)'
                }}
                itemStyle={{ color: '#38bdf8', fontWeight: 700 }}
              />
              <Line
                type="monotone"
                dataKey="posts"
                name="Social Posts"
                stroke="#0f2942"
                strokeWidth={3}
                dot={{ r: 5, fill: '#0f2942', strokeWidth: 2, stroke: '#ffffff' }}
                activeDot={{ r: 7, fill: '#38bdf8' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two-Column Responsive Section: Recent Trending Topics & Recent Activities Timeline */}
      <div className="dash-two-col-grid">
        {/* LEFT: Recent Trending Topics Table */}
        <div className="dash-card section-card">
          <div className="card-header-row">
            <div className="chr-title-group">
              <TrendingUp size={20} className="text-navy" />
              <div className="chr-text-block">
                <h3 className="chr-title">Recent Trending Topics</h3>
                <p className="chr-desc">Top hashtags and social velocity status</p>
              </div>
            </div>
          </div>

          <div className="table-responsive">
            <table className="academic-admin-table">
              <thead>
                <tr>
                  <th>Topic</th>
                  <th>Hashtag</th>
                  <th>Total Posts</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentTrendingTopics.map((row, i) => (
                  <tr key={i}>
                    <td className="font-bold">{row.trend}</td>
                    <td className="font-mono text-navy font-bold">{row.hashtag}</td>
                    <td className="font-mono">{row.posts}</td>
                    <td>
                      <span className={`status-badge-chip badge-${row.statusType}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT: Recent Activities Timeline */}
        <div className="dash-card section-card">
          <div className="card-header-row">
            <div className="chr-title-group">
              <Clock size={20} className="text-navy" />
              <div className="chr-text-block">
                <h3 className="chr-title">Recent Activities</h3>
                <p className="chr-desc">System audit trail & real-time actions</p>
              </div>
            </div>
          </div>

          <div className="activity-timeline-list">
            {recentActivities.map((act, i) => {
              const IconComp = act.icon;
              return (
                <div key={i} className="timeline-item">
                  <div className={`timeline-icon-box timeline-${act.color}`}>
                    <IconComp size={16} />
                  </div>
                  <div className="timeline-content">
                    <div className="tl-title-row">
                      <h4 className="tl-title">{act.title}</h4>
                      <span className="tl-time">{act.time}</span>
                    </div>
                    <p className="tl-desc">{act.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
