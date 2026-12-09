import React, { useState, useEffect } from 'react';
import { Sliders, Cpu, Play, RefreshCw, CheckCircle2, Trash2 } from 'lucide-react';
import { adminApiService } from '../services/api';

export default function Predictions() {
  const [confidence, setConfidence] = useState(90);
  const [targetHashtag, setTargetHashtag] = useState('#AI');
  const [isRetraining, setIsRetraining] = useState(false);
  const [lastRetrained, setLastRetrained] = useState('2026-09-02 15:48:12');
  const [msg, setMsg] = useState('');

  const [predictionsList, setPredictionsList] = useState([]);

  const loadPredictions = async () => {
    try {
      const data = await adminApiService.getPredictions();
      if (data && data.length) setPredictionsList(data);
    } catch (e) {}
  };

  useEffect(() => {
    loadPredictions();
  }, []);

  const handleRetrain = async () => {
    setIsRetraining(true);
    try {
      const res = await adminApiService.retrainModel(confidence, targetHashtag);
      if (res) {
        setLastRetrained(new Date().toLocaleString());
        if (res.prediction) {
          setPredictionsList(prev => [res.prediction, ...prev]);
        }
        setMsg(`AI Model retrained & prediction generated for ${targetHashtag}!`);
        setTimeout(() => setMsg(''), 3000);
      }
    } catch (e) {}
    setIsRetraining(false);
  };

  const handleDeletePrediction = async (id) => {
    try {
      await adminApiService.deletePrediction(id);
      setPredictionsList(prev => prev.filter(p => p.id !== id));
      setMsg('Prediction record deleted.');
      setTimeout(() => setMsg(''), 2500);
    } catch (e) {}
  };

  return (
    <div className="admin-predictions-page fade-in">
      {/* Header Row */}
      <div className="ad-page-header">
        <div className="ahb-title-stack">
          <h1 className="ad-title">Predictions Calibration & Management</h1>
          <p className="ad-sub">Calibrate time-series trend forecasting weights and trigger model retraining</p>
        </div>
      </div>

      {msg && (
        <div className="dash-card section-card" style={{ padding: '0.75rem 1rem', background: 'rgba(22, 163, 74, 0.1)', borderColor: 'rgba(22, 163, 74, 0.3)' }}>
          <span className="font-bold text-emerald" style={{ fontSize: '0.85rem' }}>{msg}</span>
        </div>
      )}

      {/* Main Controls Card */}
      <div className="dash-card section-card">
        <div className="card-header-row">
          <div className="chr-title-group">
            <Cpu size={22} className="text-navy" />
            <div className="chr-text-block">
              <h3 className="chr-title">Transformer Predictive Model Controls</h3>
              <p className="chr-desc">Time-series neural engine velocity parameters</p>
            </div>
          </div>
          <span className="status-badge-chip badge-increasing font-mono">
            <CheckCircle2 size={12} style={{ display: 'inline', marginRight: '4px' }} />
            <span>Model Active</span>
          </span>
        </div>

        <div className="predictions-controls-box font-mono">
          <div className="form-group-item">
            <label className="fg-label font-main">Target Prediction Hashtag</label>
            <select
              value={targetHashtag}
              onChange={(e) => setTargetHashtag(e.target.value)}
              className="admin-input-styled"
            >
              <option value="#AI">#AI (Technology)</option>
              <option value="#Cricket">#Cricket (Entertainment)</option>
              <option value="#Technology">#Technology (Technology)</option>
              <option value="#Python">#Python (Technology)</option>
              <option value="#Robotics">#Robotics (Technology)</option>
              <option value="#Gaming">#Gaming (Entertainment)</option>
              <option value="#Movies">#Movies (Entertainment)</option>
              <option value="#Music">#Music (Entertainment)</option>
              <option value="#Football">#Football (Entertainment)</option>
              <option value="#Fitness">#Fitness (Fitness)</option>
              <option value="#Education">#Education (Education)</option>
              <option value="#Science">#Science (Education)</option>
              <option value="#Books">#Books (Education)</option>
              <option value="#Space">#Space (Technology)</option>
              <option value="#Startups">#Startups (Business)</option>
              <option value="#Travel">#Travel (Travel)</option>
              <option value="#Food">#Food (Food)</option>
              <option value="#Fashion">#Fashion (Fashion)</option>
              <option value="#Climate">#Climate (Culture)</option>
              <option value="#Photography">#Photography (Lifestyle)</option>
            </select>
          </div>

          <div className="range-control-group">
            <div className="range-label-row">
              <label className="range-lbl font-main">Model Confidence Threshold</label>
              <span className="range-val-badge">{confidence}%</span>
            </div>
            <input
              type="range"
              min="70"
              max="99"
              value={confidence}
              onChange={(e) => setConfidence(e.target.value)}
              className="styled-range-input"
            />
          </div>

          <div className="model-info-card">
            <div className="mic-row">
              <span className="mic-lbl">Predictive Engine:</span>
              <span className="mic-val">Multi-Vector Time-Series Neural Model</span>
            </div>
            <div className="mic-row">
              <span className="mic-lbl">Target Accuracy:</span>
              <span className="mic-val text-emerald">94.8%</span>
            </div>
            <div className="mic-row">
              <span className="mic-lbl">Last Retrained:</span>
              <span className="mic-val">{lastRetrained}</span>
            </div>
          </div>

          <div className="form-actions-row">
            <button className="btn-action-primary" onClick={handleRetrain} disabled={isRetraining}>
              {isRetraining ? (
                <>
                  <RefreshCw size={16} className="spin" />
                  <span>Retraining Neural Engine...</span>
                </>
              ) : (
                <>
                  <Play size={16} />
                  <span>Generate New Prediction & Retrain Model</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Generated Predictions Records Table */}
      <div className="dash-card section-card">
        <div className="card-header-row">
          <div className="chr-title-group">
            <Sliders size={20} className="text-navy" />
            <h3 className="chr-title">Generated Predictions Records</h3>
          </div>
          <span className="count-badge-text font-mono">{predictionsList.length} Predictions Logged</span>
        </div>

        <div className="table-responsive">
          <table className="academic-admin-table">
            <thead>
              <tr>
                <th>Prediction ID</th>
                <th>Hashtag</th>
                <th>Forecast Window</th>
                <th>Expected Growth</th>
                <th>Confidence</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {predictionsList.map((p) => (
                <tr key={p.id}>
                  <td className="font-mono font-bold text-navy">{p.id}</td>
                  <td className="font-bold">{p.hashtag}</td>
                  <td className="font-mono">{p.forecastDays} Days</td>
                  <td className="font-mono text-emerald font-bold">{p.expectedGrowth}</td>
                  <td className="font-mono font-bold">{p.confidence}%</td>
                  <td>
                    <button className="btn-action-icon danger" onClick={() => handleDeletePrediction(p.id)} title="Delete Prediction">
                      <Trash2 size={14} />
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
