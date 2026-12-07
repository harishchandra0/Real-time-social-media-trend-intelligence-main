import React from 'react';
import { Flame, TrendingUp, TrendingDown, Activity } from 'lucide-react';

export default function StatusBadge({ status, statusType }) {
  const normalized = (statusType || status || '').toLowerCase();

  if (normalized.includes('viral') || normalized.includes('highly')) {
    return (
      <span className="badge badge-viral">
        <Flame size={12} />
        <span>{status || 'Highly Trending'}</span>
      </span>
    );
  }

  if (normalized.includes('increas')) {
    return (
      <span className="badge badge-increasing">
        <TrendingUp size={12} />
        <span>{status || 'Increasing'}</span>
      </span>
    );
  }

  if (normalized.includes('declin')) {
    return (
      <span
        className="badge"
        style={{ background: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca' }}
      >
        <TrendingDown size={12} />
        <span>{status || 'Declining'}</span>
      </span>
    );
  }

  return (
    <span className="badge badge-stable">
      <Activity size={12} />
      <span>{status || 'Stable'}</span>
    </span>
  );
}

