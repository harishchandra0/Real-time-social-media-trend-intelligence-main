import React, { useState } from 'react';
import { TrendingUp, ArrowUpRight, Tag, Trash2, Edit } from 'lucide-react';
import { adminApiService } from '../services/api';

export default function TrendTable({
  trends = [],
  total,
  page = 1,
  totalPages = 1,
  pageSize = 20,
  onPageChange,
  onPageSizeChange,
  title = 'Top Trending Hashtags',
  onRefresh,
  loading = false
}) {
  const [msg, setMsg] = useState('');
  const isServerPaginated = typeof onPageChange === 'function';
  const totalCount = total !== undefined ? total : trends.length;
  const startIndex = totalCount === 0 ? 0 : isServerPaginated ? (page - 1) * pageSize + 1 : 1;
  const endIndex = isServerPaginated ? Math.min(page * pageSize, totalCount) : trends.length;
  const visibleTrends = trends;

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      const nextStatus = currentStatus === 'Increasing' ? 'Stable' : 'Increasing';
      await adminApiService.updateTrendStatus(id, nextStatus);
      setMsg(`Trend status updated to ${nextStatus}.`);
      setTimeout(() => setMsg(''), 2500);
      if (onRefresh) onRefresh();
    } catch (e) {}
  };

  const handleDeleteTrend = async (id) => {
    try {
      await adminApiService.deleteTrend(id);
      setMsg(`Trend removed.`);
      setTimeout(() => setMsg(''), 2500);
      if (onRefresh) onRefresh();
    } catch (e) {}
  };

  return (
    <div className="dash-card section-card">
      <div className="card-header-row">
        <div className="chr-title-group">
          <TrendingUp size={22} className="text-navy" />
          <div className="chr-text-block">
            <h3 className="chr-title">{title}</h3>
            <p className="chr-desc">Live social hashtag growth velocity and status</p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
          <span className="count-badge-text font-mono">
            {loading
              ? `Loading ${totalCount > 0 ? totalCount.toLocaleString() : '100,000'} trends...`
              : `${totalCount.toLocaleString()} Trends Tracked (Showing ${startIndex.toLocaleString()}–${endIndex.toLocaleString()})`}
          </span>
          {isServerPaginated && onPageSizeChange && (
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', color: '#475569' }}>
              <span>Rows/page:</span>
              <select
                value={pageSize}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                style={{ padding: '0.25rem 0.45rem', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', fontSize: '0.78rem' }}
              >
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
                <option value={250}>250</option>
                <option value={500}>500</option>
                <option value={1000}>1,000</option>
              </select>
            </label>
          )}
        </div>
      </div>

      {msg && (
        <div style={{ padding: '0.5rem 0.85rem', background: 'rgba(22, 163, 74, 0.1)', borderRadius: '6px' }}>
          <span className="font-bold text-emerald" style={{ fontSize: '0.8rem' }}>{msg}</span>
        </div>
      )}

      <div className="table-responsive">
        <table className="academic-admin-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Hashtag</th>
              <th>Total Posts</th>
              <th>Growth Velocity</th>
              <th>Category</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {visibleTrends.map((item, index) => {
              const rankNum = item.rank || (index + 1);
              const statusLabel = item.status || 'Increasing';
              const badgeClass = item.statusType
                ? `badge-${item.statusType}`
                : statusLabel.includes('Viral') || statusLabel.includes('Highly')
                  ? 'badge-viral'
                  : statusLabel.includes('Increasing')
                    ? 'badge-increasing'
                    : 'badge-stable';

              return (
                <tr key={item.id || item.hashtag || index}>
                  <td className="font-mono font-bold text-navy">#{rankNum}</td>
                  <td>
                    <span className="hashtag-pill font-mono">
                      <Tag size={12} />
                      <span>{item.hashtag}</span>
                    </span>
                  </td>
                  <td className="font-mono font-bold">
                    {typeof item.posts === 'number' ? item.posts.toLocaleString() : item.posts}
                  </td>
                  <td>
                    <span className="growth-chip">
                      <ArrowUpRight size={13} />
                      <span>{item.growth}</span>
                    </span>
                  </td>
                  <td>
                    <span className="cat-badge">{item.category || 'General'}</span>
                  </td>
                  <td>
                    <button
                      onClick={() => handleToggleStatus(item.id || rankNum, statusLabel)}
                      className={`status-badge-chip ${badgeClass}`}
                      style={{ cursor: 'pointer', border: 'none' }}
                      title="Click to toggle status"
                    >
                      {statusLabel}
                    </button>
                  </td>
                  <td>
                    <button
                      className="btn-action-icon danger"
                      onClick={() => handleDeleteTrend(item.id || rankNum)}
                      title="Remove Trend"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {isServerPaginated && totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', paddingTop: '1rem', flexWrap: 'wrap', fontSize: '0.82rem', color: '#475569' }}>
          <span className="font-mono">
            Page <strong>{page.toLocaleString()}</strong> of <strong>{totalPages.toLocaleString()}</strong> ({totalCount.toLocaleString()} total hashtags)
          </span>
          <div style={{ display: 'inline-flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => onPageChange(1)}
              style={{ padding: '0.4rem 0.8rem', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', cursor: page <= 1 || loading ? 'not-allowed' : 'pointer', fontWeight: 600 }}
            >
              First
            </button>
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => onPageChange(Math.max(1, page - 1))}
              style={{ padding: '0.4rem 0.8rem', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', cursor: page <= 1 || loading ? 'not-allowed' : 'pointer', fontWeight: 600 }}
            >
              Prev
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              style={{ padding: '0.4rem 0.8rem', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', cursor: page >= totalPages || loading ? 'not-allowed' : 'pointer', fontWeight: 600 }}
            >
              Next
            </button>
            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => onPageChange(totalPages)}
              style={{ padding: '0.4rem 0.8rem', borderRadius: '6px', border: 'none', background: '#1e3a8a', color: '#fff', cursor: page >= totalPages || loading ? 'not-allowed' : 'pointer', fontWeight: 600 }}
            >
              Last ({totalPages.toLocaleString()})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
