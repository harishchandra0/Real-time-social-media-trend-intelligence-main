import React, { useState, useEffect } from 'react';
import { Database, Upload, FileText, CheckCircle2, RefreshCw, Trash2, AlertCircle } from 'lucide-react';
import { adminApiService } from '../services/api';

export default function SocialData() {
  const [datasets, setDatasets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [msg, setMsg] = useState('');

  const loadDatasets = async () => {
    setLoading(true);
    try {
      const data = await adminApiService.getDatasets();
      if (data) setDatasets(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDatasets();
  }, []);

  const handleSimulateUpload = async () => {
    setIsUploading(true);
    try {
      const dsName = `custom_feed_${Math.floor(10 + Math.random() * 89)}.csv`;
      const res = await adminApiService.uploadDataset({ filename: dsName, records: 9450 });
      if (res && res.dataset) {
        setDatasets(prev => [res.dataset, ...prev]);
        setMsg(`Dataset ${res.dataset.filename} uploaded & indexed in MongoDB!`);
        setTimeout(() => setMsg(''), 3000);
      }
    } catch (e) {}
    setIsUploading(false);
  };

  const handleDeleteDataset = async (id) => {
    try {
      await adminApiService.deleteDataset(id);
      setDatasets(prev => prev.filter(d => d.id !== id));
      setMsg(`Dataset removed from MongoDB collection.`);
      setTimeout(() => setMsg(''), 2500);
    } catch (e) {}
    setDeleteConfirmId(null);
  };

  return (
    <div className="admin-socialdata-page fade-in">
      {/* Header Row */}
      <div className="ad-page-header">
        <div className="ahb-title-stack">
          <h1 className="ad-title">Social Data & CSV Datasets</h1>
          <p className="ad-sub">Manage MongoDB indexed social media feed datasets and CSV parser logs</p>
        </div>
        <button className="btn-action-primary" onClick={handleSimulateUpload} disabled={isUploading}>
          {isUploading ? (
            <>
              <RefreshCw size={16} className="spin" />
              <span>Parsing Dataset...</span>
            </>
          ) : (
            <>
              <Upload size={16} />
              <span>Ingest New CSV Dataset</span>
            </>
          )}
        </button>
      </div>

      {msg && (
        <div className="dash-card section-card" style={{ padding: '0.75rem 1rem', background: 'rgba(22, 163, 74, 0.1)', borderColor: 'rgba(22, 163, 74, 0.3)' }}>
          <span className="font-bold text-emerald" style={{ fontSize: '0.85rem' }}>{msg}</span>
        </div>
      )}

      {/* Main Table White Card */}
      <div className="dash-card section-card">
        <div className="card-header-row">
          <div className="chr-title-group">
            <Database size={20} className="text-navy" />
            <h3 className="chr-title">Indexed MongoDB Datasets Collection</h3>
          </div>
          <span className="count-badge-text font-mono">
            {loading ? <RefreshCw size={14} className="spin" /> : `${datasets.length} Datasets Active`}
          </span>
        </div>

        <div className="table-responsive">
          <table className="academic-admin-table">
            <thead>
              <tr>
                <th>Dataset ID</th>
                <th>File Name</th>
                <th>Records Ingested</th>
                <th>Upload Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {datasets.map((ds) => (
                <tr key={ds.id}>
                  <td className="font-mono font-bold text-navy">{ds.id}</td>
                  <td className="font-bold">
                    <div className="file-name-cell">
                      <FileText size={15} className="text-navy" />
                      <span>{ds.filename}</span>
                    </div>
                  </td>
                  <td className="font-mono font-bold">{ds.records.toLocaleString()}</td>
                  <td className="font-mono">{ds.uploaded}</td>
                  <td>
                    <span className="status-badge-chip badge-increasing">
                      <CheckCircle2 size={12} style={{ display: 'inline', marginRight: '4px' }} />
                      <span>{ds.status}</span>
                    </span>
                  </td>
                  <td>
                    <button
                      className="btn-action-icon danger"
                      onClick={() => setDeleteConfirmId(ds.id)}
                      title="Delete Dataset"
                    >
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="sidebar-backdrop" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="dash-card" style={{ width: '380px', maxWidth: '90%', textAlign: 'center' }}>
            <AlertCircle size={36} className="text-amber" style={{ margin: '0 auto 0.75rem' }} />
            <h3 className="chr-title" style={{ marginBottom: '0.5rem' }}>Confirm Delete Dataset</h3>
            <p className="chr-desc" style={{ marginBottom: '1.25rem' }}>Are you sure you want to remove this dataset from MongoDB? This action cannot be undone.</p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <button className="btn-table-action" onClick={() => setDeleteConfirmId(null)}>Cancel</button>
              <button className="btn-action-primary" style={{ background: '#dc2626' }} onClick={() => handleDeleteDataset(deleteConfirmId)}>Confirm Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
