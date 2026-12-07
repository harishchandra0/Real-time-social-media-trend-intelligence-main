import React from 'react';

export default function AdminStatCard({ title, value, icon: Icon, description, badgeText, badgeColor = 'emerald' }) {
  return (
    <div className="admin-stat-card">
      <div className="asc-header">
        <span className="asc-title">{title}</span>
        <div className="asc-icon-box">
          {Icon && <Icon size={18} className="text-navy" />}
        </div>
      </div>

      <div className="asc-body">
        <h3 className="asc-value font-mono">{value}</h3>
        {badgeText && (
          <span className={`asc-badge badge-${badgeColor}`}>
            {badgeText}
          </span>
        )}
      </div>

      {description && <p className="asc-footer-desc">{description}</p>}
    </div>
  );
}
