import React, { useState, useEffect } from 'react';
import { FileText, Download, CheckCircle2, Plus, Calendar, RefreshCw } from 'lucide-react';
import { adminApiService } from '../services/api';

export default function Reports() {
  const [reportsList, setReportsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [dateFilter, setDateFilter] = useState('');
  const [msg, setMsg] = useState('');

  const loadReports = async () => {
    setLoading(true);
    try {
      const data = await adminApiService.getReports();
      if (data) setReportsList(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const title = `Executive Social Trend Audit (${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`;
      const res = await adminApiService.generateReport(title);
      if (res && res.report) {
        setReportsList(prev => [res.report, ...prev]);
        setMsg(`Report "${res.report.title}" generated successfully!`);
        setTimeout(() => setMsg(''), 3000);
      }
    } catch (e) {}
    setIsGenerating(false);
  };

  const filteredReports = dateFilter
    ? reportsList.filter(r => r.date.includes(dateFilter))
    : reportsList;

  return (
    <div className="admin-reports-page fade-in">
      {/* Header Row */}
      <div className="ad-page-header">
        <div className="ahb-title-stack">
          <h1 className="ad-title">System Reports</h1>
          <p className="ad-sub">Download system performance analytics, model accuracy audits, and CSV reports</p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div className="filter-dropdown-wrapper font-mono">
            <Calendar size={15} className="filter-icon" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="admin-select-filter"
              style={{ width: '160px' }}
            />
          </div>

          <button className="btn-action-primary" onClick={handleGenerateReport} disabled={isGenerating}>
            {isGenerating ? (
              <>
                <RefreshCw size={16} className="spin" />
                <span>Generating Report...</span>
              </>
            ) : (
              <>
                <Plus size={16} />
                <span>Generate New Report</span>
              </>
            )}
          </button>
        </div>
      </div>

      {msg && (
        <div className="dash-card section-card" style={{ padding: '0.75rem 1rem', background: 'rgba(22, 163, 74, 0.1)', borderColor: 'rgba(22, 163, 74, 0.3)' }}>
          <span className="font-bold text-emerald" style={{ fontSize: '0.85rem' }}>{msg}</span>
        </div>
      )}

      {/* Main White Card Container */}
      <div className="dash-card section-card">
        <div className="card-header-row">
          <div className="chr-title-group">
            <FileText size={20} className="text-navy" />
            <h3 className="chr-title">Generated System Performance Reports</h3>
          </div>
          <span className="count-badge-text font-mono">
            {loading ? <RefreshCw size={14} className="spin" /> : `${filteredReports.length} Reports Available`}
          </span>
        </div>

        <div className="table-responsive">
          <table className="academic-admin-table">
            <thead>
              <tr>
                <th>Report ID</th>
                <th>Title</th>
                <th>Generated Date</th>
                <th>File Size</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map((rep) => (
                <tr key={rep.id}>
                  <td className="font-mono font-bold text-navy">{rep.id}</td>
                  <td className="font-bold">{rep.title}</td>
                  <td className="font-mono">{rep.date}</td>
                  <td className="font-mono">{rep.size}</td>
                  <td>
                    <span className="status-badge-chip badge-increasing">
                      <CheckCircle2 size={12} style={{ display: 'inline', marginRight: '4px' }} />
                      <span>{rep.status}</span>
                    </span>
                  </td>
                  <td>
                    <button className="btn-table-action" onClick={() => alert(`Downloading ${rep.title}...`)}>
                      <Download size={14} />
                      <span>Download Report</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
