import React, { useState, useRef, useCallback } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:8000';

function App() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef();

  const handleFile = useCallback((f) => {
    if (!f) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(f.type)) {
      setError('Unsupported format. Please upload JPEG, PNG, or WebP.');
      return;
    }
    setFile(f);
    setResult(null);
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(f);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    handleFile(f);
  }, [handleFile]);

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    // First check if backend is reachable
    try {
      await axios.get(`${API_URL}/health`, { timeout: 3000 });
    } catch (connErr) {
      setError(
        'BACKEND NOT REACHABLE — Make sure the Python server is running:\n\ncd backend\npip install -r requirements.txt\nuvicorn main:app --reload --port 8000'
      );
      setLoading(false);
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await axios.post(`${API_URL}/analyze`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      });
      setResult(res.data);
    } catch (err) {
      if (err.code === 'ECONNABORTED') {
        setError('Request timed out. The image may be too large or the server is busy.');
      } else {
        setError(err.response?.data?.detail || `Error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const verdictClass = result ? {
    'AUTHENTIC': 'verdict-authentic',
    'LIKELY AUTHENTIC': 'verdict-likely-authentic',
    'LIKELY AI GENERATED': 'verdict-likely-ai',
    'AI GENERATED': 'verdict-ai',
  }[result.verdict] || 'verdict-ai' : '';

  return (
    <div className="app">
      {/* Header */}
      <header className="gov-header">
        <div className="gov-stripe" />
        <div className="header-inner">
          <div className="seal">
            <div className="seal-outer">
              <div className="seal-inner">
                <span className="seal-icon">⬡</span>
              </div>
            </div>
          </div>
          <div className="header-text">
            <div className="agency-name">DIGITAL AUTHENTICITY </div>
            <div className="dept-line">DIGITAL FORENSICS</div>
            <div className="classification-bar"></div>
          </div>
          <div className="header-ref">
            <div className="ref-line">SYSTEM: AIDET-V1</div>
            <div className="ref-line">STATUS: <span className="status-active">● OPERATIONAL</span></div>
            <div className="ref-line">{new Date().toLocaleDateString('en-IN')}</div>
          </div>
        </div>
        <div className="gov-stripe bottom-stripe" />
      </header>

      {/* Notice Bar */}
      <div className="notice-bar">
        <span className="notice-label"></span> 
      </div>

      <main className="main-content">
        <div className="container">

          {/* Title Block */}
          <div className="title-block">
            <div className="form-number"></div>
            <h1 className="page-title">IMAGE AUTHENTICITY VERIFICATION SYSTEM</h1>
            <div className="title-sub"> Digital Forensics Module</div>
          </div>

          {/* Instructions */}
          <div className="instructions-box">
            <div className="inst-header">▶ INSTRUCTIONS FOR SUBMISSION</div>
            <div className="inst-body">
              <div className="inst-item"><span className="inst-num">1.</span> Upload a digital image file (JPEG, PNG, or WebP format, max 20MB).</div>
              <div className="inst-item"><span className="inst-num">2.</span> Click <strong>"SUBMIT FOR ANALYSIS"</strong> to initiate automated review.</div>
              <div className="inst-item"><span className="inst-num">3.</span> Review the generated report including probability scores and detection signals.</div>
            </div>
          </div>

          <div className="two-col">
            {/* Upload Panel */}
            <div className="panel upload-panel">
              <div className="panel-header">
                <span className="panel-num">SECTION A</span>
                <span className="panel-title">EVIDENCE SUBMISSION</span>
              </div>
              <div className="panel-body">

                <div
                  className={`drop-zone ${dragOver ? 'drag-over' : ''} ${preview ? 'has-preview' : ''}`}
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={handleDrop}
                >
                  {preview ? (
                    <div className="preview-wrap">
                      <img src={preview} alt="Preview" className="preview-img" />
                      <div className="preview-overlay">
                        <span>CLICK TO REPLACE</span>
                      </div>
                    </div>
                  ) : (
                    <div className="drop-placeholder">
                      <div className="drop-icon">⬆</div>
                      <div className="drop-text">DRAG & DROP OR CLICK TO UPLOAD</div>
                      <div className="drop-sub">JPEG · PNG · WebP · Max 20MB</div>
                    </div>
                  )}
                </div>

                <input
                  type="file"
                  ref={fileRef}
                  accept="image/jpeg,image/png,image/webp"
                  style={{ display: 'none' }}
                  onChange={(e) => handleFile(e.target.files[0])}
                />

                {file && (
                  <div className="file-meta">
                    <div className="meta-row"><span>FILENAME:</span> <span>{file.name}</span></div>
                    <div className="meta-row"><span>SIZE:</span> <span>{(file.size / 1024).toFixed(1)} KB</span></div>
                    <div className="meta-row"><span>FORMAT:</span> <span>{file.type.split('/')[1].toUpperCase()}</span></div>
                  </div>
                )}

                {error && <div className="error-box">⚠ {error}</div>}

                <div className="action-row">
                  <button
                    className="btn-primary"
                    onClick={handleAnalyze}
                    disabled={!file || loading}
                  >
                    {loading ? (
                      <span className="loading-text">
                        <span className="spinner" /> ANALYZING...
                      </span>
                    ) : 'SUBMIT FOR ANALYSIS'}
                  </button>
                  {(file || result) && (
                    <button className="btn-secondary" onClick={handleReset}>CLEAR / RESET</button>
                  )}
                </div>
              </div>
            </div>

            {/* Result Panel */}
            <div className="panel result-panel">
              <div className="panel-header">
                <span className="panel-num">SECTION B</span>
                <span className="panel-title">ANALYSIS REPORT</span>
              </div>
              <div className="panel-body">
                {!result && !loading && (
                  <div className="awaiting">
                    <div className="await-icon">◫</div>
                    <div className="await-text">AWAITING SUBMISSION</div>
                    <div className="await-sub">Submit an image to generate a report</div>
                  </div>
                )}

                {loading && (
                  <div className="awaiting">
                    <div className="processing-bars">
                      {[...Array(8)].map((_, i) => (
                        <div key={i} className="bar" style={{ animationDelay: `${i * 0.1}s` }} />
                      ))}
                    </div>
                    <div className="await-text">PROCESSING</div>
                    <div className="await-sub">Running forensic analysis routines...</div>
                  </div>
                )}

                {result && (
                  <div className="report">
                    <div className={`verdict-box ${verdictClass}`}>
                      <div className="verdict-label">DETERMINATION</div>
                      <div className="verdict-text">{result.verdict}</div>
                      <div className="verdict-conf">CONFIDENCE: {result.confidence}</div>
                    </div>

                    <div className="prob-section">
                      <div className="prob-item">
                        <div className="prob-header">
                          <span>AI PROBABILITY</span>
                          <span className="prob-val ai-val">{result.ai_probability}%</span>
                        </div>
                        <div className="prob-bar-bg">
                          <div
                            className="prob-bar ai-bar"
                            style={{ width: `${result.ai_probability}%` }}
                          />
                        </div>
                      </div>
                      <div className="prob-item">
                        <div className="prob-header">
                          <span>AUTHENTIC PROBABILITY</span>
                          <span className="prob-val real-val">{result.real_probability}%</span>
                        </div>
                        <div className="prob-bar-bg">
                          <div
                            className="prob-bar real-bar"
                            style={{ width: `${result.real_probability}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="img-info">
                      <div className="info-title">IMAGE METADATA</div>
                      <div className="info-grid">
                        <div className="info-cell"><span>DIMENSIONS</span><span>{result.image_info.width}×{result.image_info.height}px</span></div>
                        <div className="info-cell"><span>FORMAT</span><span>{result.image_info.format}</span></div>
                        <div className="info-cell"><span>FILE SIZE</span><span>{result.image_info.file_size_kb} KB</span></div>
                        <div className="info-cell"><span>COLOR MODE</span><span>{result.image_info.mode}</span></div>
                      </div>
                    </div>

                    <div className="signals-section">
                      <div className="signals-title">DETECTION SIGNALS ({result.signals.length})</div>
                      {result.signals.map((s, i) => (
                        <div key={i} className={`signal-row weight-${s.weight}`}>
                          <div className="signal-name">
                            <span className={`signal-dot weight-${s.weight}`} />
                            {s.signal}
                            <span className="signal-weight">[{s.weight.toUpperCase()}]</span>
                          </div>
                          <div className="signal-detail">{s.detail}</div>
                        </div>
                      ))}
                    </div>

                    <div className="report-footer">
                      <div>REF: AIDET-{Date.now().toString(36).toUpperCase()}</div>
                      <div>GENERATED: {new Date().toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="disclaimer">
            <strong></strong>
          </div>
        </div>
      </main>

      <footer className="gov-footer">
        <div className="footer-inner">
          <span></span>
          <span>·</span>
          <span></span>
          <span>·</span>
          <span>FOR OFFICIAL USE</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
