import React, { useState } from 'react';
import { UploadCloud, FileSpreadsheet, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { clientApi } from '../services/api';
import StatusBadge from '../components/StatusBadge';

const SAMPLE_CSV = `date,text,hashtag,likes,comments,shares,platform
2026-08-25,AI agents are transforming software engineering workflows,#AI,420,58,112,Twitter
2026-08-26,Record breaking century in cricket world series,#Cricket,890,145,230,Instagram
2026-08-27,Breakthrough open source LLM benchmark released,#AI,510,74,160,LinkedIn
2026-08-28,Next-gen cloud architecture trends for startups,#Technology,310,41,85,YouTube
2026-08-29,Summer blockbuster movie breaks opening weekend records,#Movies,295,38,72,Facebook`;

export default function UploadPage() {
  const [fileName, setFileName] = useState('custom_social_feed.csv');
  const [csvText, setCsvText] = useState('');
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const readFile = (file) => {
    if (!file) return;
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setCsvText(String(ev.target?.result || ''));
      setError('');
    };
    reader.readAsText(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    readFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await clientApi.uploadCSV({
        csvText: csvText.trim() || undefined,
        filename: fileName || 'custom_feed_ingested.csv'
      });
      setResult(res);
    } catch (err) {
      setError(err.message || 'CSV upload failed. Please make sure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="site-container subpage-wrap">
      <div className="page-header">
        <h1 className="page-title">Upload &amp; Analyze Your CSV Dataset</h1>
        <p className="page-desc">
          Upload a CSV file (`date, text, hashtag, likes, comments, shares, platform`) to run AI sentiment analysis and update live trends
        </p>
      </div>

      <div className="two-col-grid" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="section-header">
            <h2 className="section-title">Dataset Input</h2>
            <button
              type="button"
              className="btn btn-outline"
              style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}
              onClick={() => {
                setFileName('sample_social_feed.csv');
                setCsvText(SAMPLE_CSV);
                setError('');
              }}
            >
              <Sparkles size={14} />
              <span>Load Sample CSV</span>
            </button>
          </div>

          {error && (
            <div className="alert-banner alert-error">
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <label
              className={`dropzone ${dragging ? 'dragging' : ''}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept=".csv,text/csv"
                style={{ display: 'none' }}
                onChange={(e) => readFile(e.target.files?.[0])}
              />
              <UploadCloud size={32} color="#4f46e5" style={{ marginBottom: '0.5rem' }} />
              <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                Drag &amp; drop a CSV file here, or click to select
              </div>
              <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '0.25rem' }}>
                File: <strong>{fileName}</strong>
              </div>
            </label>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                CSV Content Preview
              </label>
              <textarea
                rows={7}
                className="textarea-control"
                style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}
                placeholder="date,text,hashtag,likes,comments,shares,platform&#10;2026-08-25,AI agents are trending,#AI,420,58,112,Twitter"
                value={csvText}
                onChange={(e) => setCsvText(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-brand" disabled={loading}>
              <FileSpreadsheet size={16} />
              <span>{loading ? 'Analyzing Dataset...' : 'Upload & Classify Sentiment'}</span>
            </button>
          </form>
        </div>

        <div className="card">
          <h2 className="section-title" style={{ marginBottom: '0.85rem' }}>Analysis Results</h2>
          {!result ? (
            <div className="alert-banner alert-info" style={{ marginBottom: 0 }}>
              <FileSpreadsheet size={16} />
              <span>Upload a CSV or click &ldquo;Load Sample CSV&rdquo; and submit to view extracted hashtags and sentiment metrics.</span>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div className="alert-banner alert-success" style={{ marginBottom: 0 }}>
                <CheckCircle2 size={16} />
                <span>{result.message || 'Dataset uploaded and analyzed!'}</span>
              </div>

              <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', marginBottom: 0 }}>
                <div className="card" style={{ padding: '0.9rem' }}>
                  <div className="kpi-label">Dataset ID</div>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem', marginTop: '0.2rem' }}>{result.datasetId}</div>
                </div>
                <div className="card" style={{ padding: '0.9rem' }}>
                  <div className="kpi-label">Records</div>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem', marginTop: '0.2rem' }}>
                    {Number(result.totalRecords || 0).toLocaleString()}
                  </div>
                </div>
                <div className="card" style={{ padding: '0.9rem' }}>
                  <div className="kpi-label">Hashtags</div>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem', marginTop: '0.2rem' }}>
                    {result.extractedHashtagsCount ?? result.topTrendingHashtags?.length ?? 0}
                  </div>
                </div>
              </div>

              {result.sentimentSummary && (
                <div className="card" style={{ padding: '0.95rem', background: '#f8fafc' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem', marginBottom: '0.45rem' }}>Sentiment Distribution</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: 700 }}>
                    <span style={{ color: '#15803d' }}>Positive: {result.sentimentSummary.positivePercentage ?? 0}%</span>
                    <span style={{ color: '#be123c' }}>Negative: {result.sentimentSummary.negativePercentage ?? 0}%</span>
                    <span style={{ color: '#0369a1' }}>Neutral: {result.sentimentSummary.neutralPercentage ?? 0}%</span>
                  </div>
                </div>
              )}

              {Array.isArray(result.topTrendingHashtags) && result.topTrendingHashtags.length > 0 && (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Hashtag</th>
                        <th>Posts</th>
                        <th>Growth</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.topTrendingHashtags.slice(0, 6).map((tag, i) => (
                        <tr key={tag.id || i}>
                          <td style={{ fontWeight: 800 }}>{tag.hashtag}</td>
                          <td>{Number(tag.posts ?? tag.totalPosts ?? 0).toLocaleString()}</td>
                          <td style={{ color: '#16a34a', fontWeight: 700 }}>{tag.growth || tag.growthRate || '+15%'}</td>
                          <td>
                            <StatusBadge status={tag.status || tag.trendStatus} statusType={tag.statusType} />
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
      </div>
    </div>
  );
}
