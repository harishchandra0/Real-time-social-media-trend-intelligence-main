import React, { useState, useEffect, useCallback } from 'react';
import { Filter, Search, Plus, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import TrendTable from '../components/TrendTable';
import { adminApiService } from '../services/api';

const ADMIN_CATEGORIES = [
  'Culture',
  'Food',
  'Business',
  'Fitness',
  'Technology',
  'Lifestyle',
  'Entertainment',
  'Travel',
  'Education',
  'Fashion'
];

const INITIAL_FORM = {
  hashtag: '',
  category: 'Technology',
  totalPosts: '',
  growthVelocity: '25',
  trendStatus: 'Highly Trending',
  rank: ''
};

export default function Trends() {
  const [trends, setTrends] = useState([]);
  const [categories, setCategories] = useState(ADMIN_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [totalTrends, setTotalTrends] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [showAddModal, setShowAddModal] = useState(false);
  const [formState, setFormState] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const loadTrends = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminApiService.getTrendsPaginated({
        page,
        limit: pageSize,
        search: debouncedSearch,
        category: selectedCategory
      });
      if (data && Array.isArray(data.items)) {
        setTrends(data.items);
        setTotalTrends(data.total ?? data.items.length);
        setTotalPages(data.totalPages || 1);
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, debouncedSearch, selectedCategory]);

  useEffect(() => {
    loadTrends();
  }, [loadTrends]);

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!formState.hashtag.trim()) {
      setFormError('Please enter a hashtag name.');
      return;
    }

    setSaving(true);
    try {
      const res = await adminApiService.createTrend({
        hashtag: formState.hashtag.trim(),
        category: formState.category,
        totalPosts: Number(formState.totalPosts) || 0,
        growthVelocity: Number(formState.growthVelocity) || 0,
        trendStatus: formState.trendStatus,
        ...(formState.rank ? { rank: Number(formState.rank) } : {})
      });

      if (res?.trend) {
        setTrends((prev) => [res.trend, ...prev]);
        setTotalTrends((prev) => prev + 1);
      }
      setNotice(res?.message || `${formState.hashtag} added successfully!`);
      setTimeout(() => setNotice(''), 4000);
      setFormState(INITIAL_FORM);
      setShowAddModal(false);
    } catch (err) {
      setFormError(err.message || 'Failed to add hashtag.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-trends-page fade-in">
      {/* Header Row */}
      <div className="ad-page-header">
        <div className="ahb-title-stack">
          <h1 className="ad-title">Trends Analytics & Management</h1>
          <p className="ad-sub">Monitor real-time social hashtag growth rates, update status, and manage all {totalTrends > 0 ? totalTrends.toLocaleString() : '100,000'} trends</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="search-box-wrapper font-mono">
            <Search size={15} className="search-icon" />
            <input
              type="text"
              placeholder="Search hashtag..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="admin-search-input"
              style={{ width: '220px' }}
            />
          </div>

          <div className="filter-dropdown-wrapper font-mono">
            <Filter size={15} className="filter-icon" />
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setPage(1);
              }}
              className="admin-select-filter"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <button
            type="button"
            className="btn-action-primary"
            onClick={() => {
              setFormError('');
              setShowAddModal(true);
            }}
          >
            <Plus size={16} />
            <span>Add Hashtag</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="dash-card section-card" style={{ padding: '0.75rem 1rem', background: 'rgba(22, 163, 74, 0.1)', borderColor: 'rgba(22, 163, 74, 0.3)', flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={16} className="text-emerald" />
          <span className="font-bold text-emerald" style={{ fontSize: '0.85rem' }}>{notice}</span>
        </div>
      )}

      {/* Main Table White Card */}
      <TrendTable
        trends={trends}
        total={totalTrends}
        page={page}
        totalPages={totalPages}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(nextSize) => {
          setPageSize(nextSize);
          setPage(1);
        }}
        loading={loading}
        title={`Trending Hashtags (${selectedCategory})`}
        onRefresh={loadTrends}
      />

      {/* Add Hashtag Modal */}
      {showAddModal && (
        <div
          className="sidebar-backdrop"
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
          onClick={() => !saving && setShowAddModal(false)}
        >
          <div className="dash-card" style={{ width: '460px', maxWidth: '100%' }} onClick={(e) => e.stopPropagation()}>
            <div className="card-header-row" style={{ marginBottom: '1rem' }}>
              <h3 className="chr-title">Add New Hashtag to MongoDB</h3>
              <button
                type="button"
                className="afs-close-btn"
                style={{ display: 'block', color: 'var(--text-primary)' }}
                onClick={() => !saving && setShowAddModal(false)}
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.6rem 0.85rem', marginBottom: '0.9rem', borderRadius: '6px', background: 'rgba(220, 38, 38, 0.1)', border: '1px solid rgba(220, 38, 38, 0.3)', color: '#dc2626', fontSize: '0.82rem', fontWeight: 600 }}>
                <AlertCircle size={15} />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="settings-form font-mono">
              <div className="form-group-item">
                <label className="fg-label font-main">Hashtag *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. #viralindia"
                  value={formState.hashtag}
                  onChange={(e) => setFormState({ ...formState, hashtag: e.target.value })}
                  className="admin-input-styled"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group-item">
                  <label className="fg-label font-main">Category</label>
                  <select
                    value={formState.category}
                    onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                    className="admin-input-styled"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group-item">
                  <label className="fg-label font-main">Trend Status</label>
                  <select
                    value={formState.trendStatus}
                    onChange={(e) => setFormState({ ...formState, trendStatus: e.target.value })}
                    className="admin-input-styled"
                  >
                    <option value="Highly Trending">Highly Trending</option>
                    <option value="Increasing">Increasing</option>
                    <option value="Stable">Stable</option>
                    <option value="Declining">Declining</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
                <div className="form-group-item">
                  <label className="fg-label font-main">Total Posts</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="e.g. 50000"
                    value={formState.totalPosts}
                    onChange={(e) => setFormState({ ...formState, totalPosts: e.target.value })}
                    className="admin-input-styled"
                  />
                </div>

                <div className="form-group-item">
                  <label className="fg-label font-main">Growth Velocity (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 25"
                    value={formState.growthVelocity}
                    onChange={(e) => setFormState({ ...formState, growthVelocity: e.target.value })}
                    className="admin-input-styled"
                  />
                </div>
              </div>

              <div className="form-group-item">
                <label className="fg-label font-main">Rank (optional — auto next rank if blank)</label>
                <input
                  type="number"
                  min="1"
                  placeholder="Auto (e.g. 100001)"
                  value={formState.rank}
                  onChange={(e) => setFormState({ ...formState, rank: e.target.value })}
                  className="admin-input-styled"
                />
              </div>

              <div className="form-actions-row" style={{ marginTop: '0.5rem' }}>
                <button type="submit" className="btn-action-primary" style={{ width: '100%' }} disabled={saving}>
                  {saving ? 'Saving to MongoDB...' : 'Save Hashtag'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
