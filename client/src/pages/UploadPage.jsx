import React, { useMemo, useState } from 'react';
import { UploadCloud, FileSpreadsheet, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { clientApi } from '../services/api';
import StatusBadge from '../components/StatusBadge';

const SAMPLE_CSV = `date,text,hashtag,likes,comments,shares,platform
2026-08-25,AI agents are transforming software engineering workflows,#AI,420,58,112,Twitter
2026-08-26,Record breaking century in cricket world series,#Cricket,890,145,230,Instagram
2026-08-27,Breakthrough open source LLM benchmark released,#AI,510,74,160,LinkedIn
2026-08-28,Next-gen cloud architecture trends for startups,#Technology,310,41,85,YouTube
2026-08-29,Summer blockbuster movie breaks opening weekend records,#Movies,295,38,72,Facebook`;

const CHUNK_SIZE_BYTES = 1_200_000; // ~1.2 MB per batch (safely under Vercel's 4.5 MB limit)
const MAX_EDITABLE_BYTES = 120_000;

function splitCsvIntoChunks(text) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length <= 1) return [text];

  const header = lines[0];
  const chunks = [];
  let currentLines = [header];
  let currentBytes = header.length + 1;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    if (currentLines.length > 1 && (currentBytes + line.length > CHUNK_SIZE_BYTES || currentLines.length > 5000)) {
      chunks.push(currentLines.join('\n'));
      currentLines = [header];
      currentBytes = header.length + 1;
    }
    currentLines.push(line);
    currentBytes += line.length + 1;
  }

  if (currentLines.length > 1) {
    chunks.push(currentLines.join('\n'));
  }

  return chunks.length > 0 ? chunks : [text];
}

export default function UploadPage() {
  const [fileName, setFileName] = useState('custom_social_feed.csv');
  const [csvText, setCsvText] = useState('');
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progressMsg, setProgressMsg] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const isLargeFile = csvText.length > MAX_EDITABLE_BYTES;

  const previewInfo = useMemo(() => {
    if (!csvText) return { preview: '', totalRows: 0 };
    if (!isLargeFile) {
      const count = Math.max(0, csvText.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      return { preview: csvText, totalRows: count };
    }
    const allLines = csvText.split(/\r?\n/).filter((l) => l.trim());
    return {
      preview: allLines.slice(0, 60).join('\n') + `\n... (${(allLines.length - 1).toLocaleString()} total data rows)`,
      totalRows: Math.max(0, allLines.length - 1)
    };
  }, [csvText, isLargeFile]);

  const readFile = (file) => {
    if (!file) return;
    setFileName(file.name);
    setError('');
    setResult(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setCsvText(String(ev.target?.result || ''));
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
    setProgressMsg('');

    const trimmed = csvText.trim();
    if (!trimmed) {
      setError('Please select a CSV file or click "Load Sample CSV" first.');
      return;
    }

    setLoading(true);
    try {
      const chunks = splitCsvIntoChunks(trimmed);
      let totalRecords = 0;
      let totalPos = 0;
      let totalNeg = 0;
      let totalNeu = 0;
      let datasetId = '';
      const tagAggregate = {};

      for (let idx = 0; idx < chunks.length; idx++) {
        if (chunks.length > 1) {
          const pct = Math.round(((idx + 1) / chunks.length) * 100);
          setProgressMsg(`Uploading & analyzing batch ${idx + 1} of ${chunks.length} (${pct}%)...`);
        } else {
          setProgressMsg('Analyzing dataset & syncing with MongoDB...');
        }

        const res = await clientApi.uploadCSV({
          csvText: chunks[idx],
          filename: fileName || 'custom_feed_ingested.csv',
          chunkIndex: idx,
          totalChunks: chunks.length
        });

        datasetId = res.datasetId || datasetId;
        totalRecords += Number(res.totalRecords || 0);
        if (res.sentimentSummary) {
          totalPos += Number(res.sentimentSummary.positive || 0);
          totalNeg += Number(res.sentimentSummary.negative || 0);
          totalNeu += Number(res.sentimentSummary.neutral || 0);
        }

        if (Array.isArray(res.topTrendingHashtags)) {
          for (const tag of res.topTrendingHashtags) {
            const key = String(tag.hashtag || '').toLowerCase();
            if (!key) continue;
            if (!tagAggregate[key]) {
              tagAggregate[key] = { ...tag };
            } else {
              tagAggregate[key].posts = Number(tagAggregate[key].posts || 0) + Number(tag.posts || 0);
              tagAggregate[key].totalPosts = tagAggregate[key].posts;
              tagAggregate[key].engagement = Number(tagAggregate[key].engagement || 0) + Number(tag.engagement || 0);
            }
          }
        }
      }

      const mergedTags = Object.values(tagAggregate).sort(
        (a, b) => Number(b.engagement || b.posts || 0) - Number(a.engagement || a.posts || 0)
      );
      const sumSent = Math.max(1, totalPos + totalNeg + totalNeu);
      const posPct = Math.round((totalPos / sumSent) * 100);
      const negPct = Math.round((totalNeg / sumSent) * 100);
      const neuPct = Math.max(0, 100 - posPct - negPct);

      setResult({
        success: true,
        datasetId,
        fileName,
        totalRecords,
        extractedHashtagsCount: mergedTags.length,
        sentimentSummary: {
          total: totalRecords,
          positive: totalPos,
          negative: totalNeg,
          neutral: totalNeu,
          positivePercentage: posPct,
          negativePercentage: negPct,
          neutralPercentage: neuPct
        },
        topTrendingHashtags: mergedTags,
        message: `Successfully analyzed & saved ${totalRecords.toLocaleString()} records from ${fileName}!`
      });
    } catch (err) {
      setError(err.message || 'CSV upload failed. Please try again.');
    } finally {
      setLoading(false);
      setProgressMsg('');
    }
  };

  return (
    <div className="site-container subpage-wrap">
      <div className="page-header">
        <h1 className="page-title">Upload &amp; Analyze Your CSV Dataset</h1>
        <p className="page-desc">
          Upload any CSV file (including large 100k+ post feeds) to run sentiment analysis and update live MongoDB trends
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
                setResult(null);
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

          {progressMsg && (
            <div className="alert-banner alert-info">
              <FileSpreadsheet size={16} />
              <span>{progressMsg}</span>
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
                {previewInfo.totalRows > 0 && ` (${previewInfo.totalRows.toLocaleString()} rows)`}
              </div>
            </label>

            <div>
              <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.35rem' }}>
                CSV Content Preview {isLargeFile && '(Read-only preview for large file)'}
              </label>
              <textarea
                rows={7}
                className="textarea-control"
                style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}
                placeholder="date,text,hashtag,likes,comments,shares,platform&#10;2026-08-25,AI agents are trending,#AI,420,58,112,Twitter"
                value={previewInfo.preview}
                readOnly={isLargeFile}
                onChange={(e) => {
                  if (!isLargeFile) setCsvText(e.target.value);
                }}
              />
            </div>

            <button type="submit" className="btn btn-brand" disabled={loading}>
              <FileSpreadsheet size={16} />
              <span>{loading ? 'Processing Dataset...' : 'Upload & Classify Sentiment'}</span>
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
                  <div style={{ fontWeight: 800, fontSize: '0.95rem', marginTop: '0.2rem', wordBreak: 'break-all' }}>{result.datasetId}</div>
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
                      {result.topTrendingHashtags.slice(0, 10).map((tag, i) => (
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
