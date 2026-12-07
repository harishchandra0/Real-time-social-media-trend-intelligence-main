import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  RefreshCw,
  CheckCircle2,
  Instagram,
  AlertCircle,
  ExternalLink,
  Database
} from 'lucide-react';
import { clientApi } from '../services/api';
import StatusBadge from '../components/StatusBadge';

export default function TrendsPage() {
  const [trends, setTrends] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [categories, setCategories] = useState(['All']);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalTrends, setTotalTrends] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [dataSource, setDataSource] = useState('mongodb');
  const [loading, setLoading] = useState(true);
  const [searchNotice, setSearchNotice] = useState('');

  // Live Apify Instagram Scraper State
  const [scrapeHashtags, setScrapeHashtags] = useState('natgeo');
  const [resultsLimit, setResultsLimit] = useState(20);
  const [apifyToken, setApifyToken] = useState('');
  const [scraping, setScraping] = useState(false);
  const [scrapeError, setScrapeError] = useState('');
  const [scrapeResult, setScrapeResult] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadTrends = useCallback(async () => {
    setLoading(true);
    const res = await clientApi.getTrendsPaginated({
      page,
      limit: pageSize,
      search: debouncedSearch,
      category
    });
    setTrends(res.items || []);
    setTotalTrends(res.total ?? (res.items || []).length);
    setTotalPages(res.totalPages || 1);
    setCategories(res.categories || ['All']);
    setDataSource(res.source || 'mongodb');
    setLoading(false);
  }, [page, pageSize, debouncedSearch, category]);

  useEffect(() => {
    loadTrends();
  }, [loadTrends]);

  const startIndex = totalTrends === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIndex = Math.min(page * pageSize, totalTrends);

  const handleLogSearch = async (e) => {
    e.preventDefault();
    if (!search.trim()) return;
    const res = await clientApi.logSearch(search.trim());
    setSearchNotice(res?.message || `Logged search for "${search.trim()}"`);
    loadTrends();
  };

  const handleScrapeInstagram = async (e) => {
    e.preventDefault();
    setScrapeError('');
    setScraping(true);
    try {
      const tags = scrapeHashtags
        .split(',')
        .map((s) => s.trim().replace(/^#/, ''))
        .filter(Boolean);
      const res = await clientApi.scrapeInstagram({
        hashtags: tags.length ? tags : ['natgeo'],
        resultsLimit,
        apifyToken: apifyToken.trim()
      });
      setScrapeResult(res);
      loadTrends();
    } catch (err) {
      setScrapeError(err.message || 'Failed to run Apify Instagram scraper.');
    } finally {
      setScraping(false);
    }
  };

  return (
    <div className="site-container subpage-wrap">
      <div
        className="page-header"
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}
      >
        <div>
          <h1 className="page-title">Explore Live Social Trends</h1>
          <p className="page-desc">
            Search hashtags, filter categories, or scrape live Instagram posts via Apify into MongoDB
          </p>
        </div>
        <button type="button" className="btn btn-outline" onClick={loadTrends}>
          <RefreshCw size={15} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Live Instagram Hashtag Scraper (Apify) */}
      <div className="card" style={{ marginBottom: '1.35rem' }}>
        <div className="section-header" style={{ marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 9,
                background: 'linear-gradient(135deg, #f59e0b 0%, #ec4899 55%, #8b5cf6 100%)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Instagram size={18} />
            </div>
            <div>
              <h2 className="section-title">Live Instagram Hashtag Scraper (Apify)</h2>
              <p className="section-subtitle">
                Fetches real Instagram posts, classifies sentiment, and saves to MongoDB Atlas
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleScrapeInstagram}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(185px, 1fr))', gap: '0.75rem', alignItems: 'end' }}
        >
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }}>
              Hashtags (comma separated)
            </label>
            <input
              type="text"
              className="input-control"
              value={scrapeHashtags}
              onChange={(e) => setScrapeHashtags(e.target.value)}
              placeholder="natgeo, photography"
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }}>
              Posts Limit
            </label>
            <input
              type="number"
              min={1}
              max={100}
              className="input-control"
              value={resultsLimit}
              onChange={(e) => setResultsLimit(Number(e.target.value) || 20)}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, marginBottom: '0.3rem' }}>
              Apify Token (optional if set in server/.env)
            </label>
            <input
              type="password"
              className="input-control"
              value={apifyToken}
              onChange={(e) => setApifyToken(e.target.value)}
              placeholder="apify_api_..."
            />
          </div>

          <button type="submit" className="btn btn-brand" disabled={scraping}>
            <Instagram size={15} />
            <span>{scraping ? 'Scraping...' : 'Scrape Live Posts'}</span>
          </button>
        </form>

        {scrapeError && (
          <div className="alert-banner alert-error" style={{ marginTop: '0.9rem', marginBottom: 0 }}>
            <AlertCircle size={16} />
            <span>{scrapeError}</span>
          </div>
        )}

        {scrapeResult && (
          <div style={{ marginTop: '1rem' }}>
            <div className="alert-banner alert-success">
              <CheckCircle2 size={16} />
              <span>{scrapeResult.message}</span>
              {scrapeResult.datasetUrl && (
                <a
                  href={scrapeResult.datasetUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: '0.3rem', textDecoration: 'underline' }}
                >
                  <span>Apify Dataset</span>
                  <ExternalLink size={13} />
                </a>
              )}
            </div>

            {Array.isArray(scrapeResult.posts) && scrapeResult.posts.length > 0 && (
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Account</th>
                      <th>Caption</th>
                      <th>Likes</th>
                      <th>Comments</th>
                      <th>Sentiment</th>
                    </tr>
                  </thead>
                  <tbody>
                    {scrapeResult.posts.slice(0, 6).map((post, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 700 }}>@{post.ownerUsername}</td>
                        <td style={{ maxWidth: 380, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {post.text}
                        </td>
                        <td>{Number(post.likes).toLocaleString()}</td>
                        <td>{Number(post.comments).toLocaleString()}</td>
                        <td>
                          <span
                            className={`badge ${
                              post.sentiment === 'Positive'
                                ? 'badge-increasing'
                                : post.sentiment === 'Negative'
                                  ? 'badge-viral'
                                  : 'badge-stable'
                            }`}
                          >
                            {post.sentiment}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Existing Trend Search & Filter */}
      <div className="card" style={{ marginBottom: '1.35rem' }}>
        <form onSubmit={handleLogSearch} style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ flex: '1 1 260px', position: 'relative' }}>
            <Search size={16} style={{ position: 'absolute', left: '0.85rem', top: '0.78rem', color: '#64748b' }} />
            <input
              type="text"
              className="input-control"
              style={{ paddingLeft: '2.35rem' }}
              placeholder="Search or track any hashtag (e.g. #AI, #Cricket, #FinTech)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-brand">
            <Search size={15} />
            <span>Track &amp; Search</span>
          </button>
        </form>

        <div className="chip-row" style={{ marginTop: '1rem' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip-btn ${category === cat ? 'active' : ''}`}
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ marginTop: '0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.84rem', color: '#475569' }}>
          <span>
            Showing <strong>{startIndex.toLocaleString()}&ndash;{endIndex.toLocaleString()}</strong> of{' '}
            <strong>{totalTrends.toLocaleString()}</strong> hashtags (Page <strong>{page.toLocaleString()}</strong> of{' '}
            <strong>{totalPages.toLocaleString()}</strong>)
          </span>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.8rem' }}>
              <span>Rows/page:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setPage(1);
                }}
                className="input-control"
                style={{ width: 'auto', padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
              >
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={250}>250</option>
                <option value={500}>500</option>
                <option value={1000}>1,000</option>
              </select>
            </label>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600, color: dataSource === 'mongodb' ? '#16a34a' : '#2563eb' }}>
              <Database size={14} />
              <span>{dataSource === 'mongodb' ? 'MongoDB Atlas Synced' : 'JSON Dataset Mode'}</span>
            </span>
          </div>
        </div>

        {searchNotice && (
          <div className="alert-banner alert-success" style={{ marginTop: '1rem', marginBottom: 0 }}>
            <CheckCircle2 size={16} />
            <span>{searchNotice}</span>
          </div>
        )}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Hashtag</th>
                <th>Category</th>
                <th>Total Posts</th>
                <th>Growth Velocity (24h)</th>
                <th>Status</th>
                <th>Forecast</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '2rem' }}>
                    Loading {totalTrends > 0 ? totalTrends.toLocaleString() : '100,000'} hashtags from database...
                  </td>
                </tr>
              ) : trends.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
                    No matching hashtags found. Click &ldquo;Track &amp; Search&rdquo; above to log &ldquo;{search}&rdquo;.
                  </td>
                </tr>
              ) : (
                trends.map((trend) => {
                  const isNeg = String(trend.growth || '').trim().startsWith('-');
                  return (
                    <tr key={trend.id || `${trend.rank}-${trend.hashtag}`}>
                      <td style={{ fontWeight: 800 }}>#{trend.rank}</td>
                      <td style={{ fontWeight: 800, color: '#0f172a' }}>{trend.hashtag}</td>
                      <td>{trend.category}</td>
                      <td>{Number(trend.posts).toLocaleString()}</td>
                      <td style={{ fontWeight: 700, color: isNeg ? '#dc2626' : '#16a34a' }}>{trend.growth}</td>
                      <td>
                        <StatusBadge status={trend.status} statusType={trend.statusType} />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-brand"
                          style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
                          onClick={() => navigate(`/predict?tag=${encodeURIComponent(trend.hashtag)}`)}
                        >
                          <Sparkles size={13} />
                          <span>Run Forecast</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
              flexWrap: 'wrap',
              paddingTop: '1rem',
              borderTop: '1px solid #e2e8f0',
              marginTop: '0.75rem',
              fontSize: '0.84rem',
              color: '#475569'
            }}
          >
            <span>
              Page <strong>{page.toLocaleString()}</strong> of <strong>{totalPages.toLocaleString()}</strong> ({totalTrends.toLocaleString()} total hashtags)
            </span>
            <div style={{ display: 'inline-flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={page <= 1 || loading}
                onClick={() => setPage(1)}
              >
                First
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
              <button
                type="button"
                className="btn btn-brand"
                disabled={page >= totalPages || loading}
                onClick={() => setPage(totalPages)}
              >
                Last ({totalPages.toLocaleString()})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
