import { useState, useRef } from 'react';
import Papa from 'papaparse';
import { customersAPI, riskAPI, mlAPI } from '../../services/api';

// ─── Client-side AI risk engine (mirrors backend logic) ──────────
function computeRiskScore(row) {
  let score = 10;
  const factors = [];
  const age = parseInt(row.account_age_days || row.age || '0') || 0;
  const txCount = parseInt(row.transaction_count || row.txns || '0') || 0;
  const avgAmount = parseFloat(row.avg_transaction_amount || row.avg_amount || '0') || 0;
  const failedRate = parseFloat(row.failed_rate || '0') || 0;
  const countries = parseInt(row.country_count || '1') || 1;

  if (age < 7)   { score += 20; factors.push('New account'); }
  else if (age < 30) { score += 10; factors.push('Young account'); }

  if (txCount > 50) { score += 20; factors.push('High transaction volume'); }
  else if (txCount > 20) { score += 10; factors.push('Elevated transaction rate'); }

  if (avgAmount > 10000) { score += 25; factors.push('Large avg transaction'); }
  else if (avgAmount > 5000) { score += 12; factors.push('Above-avg transaction size'); }

  if (failedRate > 0.3) { score += 20; factors.push('High failed transaction rate'); }
  else if (failedRate > 0.1) { score += 10; factors.push('Some failed transactions'); }

  if (countries > 3) { score += 25; factors.push('Multi-country activity'); }
  else if (countries > 1) { score += 10; factors.push('Multi-country'); }

  score = Math.min(100, Math.max(0, score));
  const level = score >= 75 ? 'High' : score >= 40 ? 'Medium' : 'Low';

  return { score, level, factors };
}

// ─── Anomaly detection (Z-score on numeric fields) ───────────────
function detectAnomalies(rows, field) {
  const vals = rows.map(r => parseFloat(r[field])).filter(v => !isNaN(v));
  if (vals.length < 3) return [];
  const mean   = vals.reduce((a, b) => a + b, 0) / vals.length;
  const stdDev = Math.sqrt(vals.map(x => Math.pow(x - mean, 2)).reduce((a, b) => a + b, 0) / vals.length);
  if (stdDev === 0) return [];
  return rows
    .filter(r => {
      const v = parseFloat(r[field]);
      return !isNaN(v) && Math.abs(v - mean) > 2.5 * stdDev;
    })
    .map(r => ({ name: r.name || r.customer || '—', field, value: r[field] }));
}

function buildSummary(enriched) {
  const high   = enriched.filter(r => r._level === 'High');
  const medium = enriched.filter(r => r._level === 'Medium');
  const low    = enriched.filter(r => r._level === 'Low');
  const avgScore = Math.round(enriched.reduce((s, r) => s + r._score, 0) / (enriched.length || 1));
  const topFactor = {};
  enriched.forEach(r => r._factors.forEach(f => { topFactor[f] = (topFactor[f] || 0) + 1; }));
  const topFactorsSorted = Object.entries(topFactor).sort((a, b) => b[1] - a[1]).slice(0, 3);

  return { high: high.length, medium: medium.length, low: low.length, avgScore, topFactorsSorted };
}

const RISK_COLORS = { High: '#DF1B41', Medium: '#FF7A00', Low: '#00D924' };
const RISK_BG     = { High: '#DF1B4115', Medium: '#FF7A0015', Low: '#00D92415' };

export default function UploadTab({ onImportComplete }) {
  const [step,        setStep]        = useState('idle');
  const [rawRows,     setRawRows]     = useState([]);
  const [headers,     setHeaders]     = useState([]);
  const [enriched,    setEnriched]    = useState([]);
  const [anomalies,   setAnomalies]   = useState([]);
  const [summary,     setSummary]     = useState(null);
  const [progress,    setProgress]    = useState('');
  const [error,       setError]       = useState('');
  const [importing,   setImporting]   = useState(false);
  const [imported,    setImported]    = useState(false);
  const [_cachedFile, _setCachedFile] = useState(null);
  const fileRef = useRef();

  const reset = () => {
    setStep('idle'); setRawRows([]); setHeaders([]); setEnriched([]);
    setAnomalies([]); setSummary(null); setProgress(''); setError('');
    setImporting(false); setImported(false); _setCachedFile(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleFile = async e => {
    const file = e.target.files[0];
    if (!file) return;
    _setCachedFile(file);   // ← cache for ML upload
    setError('');
    setStep('preview');
    setProgress('Parsing CSV…');

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: h => h.trim().toLowerCase().replace(/\s+/g, '_'),
      complete: ({ data, meta, errors }) => {
        if (errors.length && data.length === 0) {
          setError('CSV parse error: ' + errors[0].message);
          setStep('error');
          return;
        }
        if (!data.length) {
          setError('CSV is empty or has no data rows.');
          setStep('error');
          return;
        }
        setHeaders(meta.fields || Object.keys(data[0]));
        setRawRows(data);
        setProgress('');
      },
      error: err => {
        setError(err.message);
        setStep('error');
      },
    });
  };

  const runAnalysis = async () => {
    setStep('analyzing');
    setProgress('Sending data to ML engine…');

    try {
      // Rebuild the original file from rawRows and send to ML service
      // We need to re-upload the file — so we store it on parse
      if (_cachedFile) {
        setProgress('Running XGBoost + IsolationForest analysis…');
        const formData = new FormData();
        formData.append('file', _cachedFile);

        const response = await mlAPI.analyzeCSV(formData);
        const mlData = response.data;

        setProgress('Processing ML predictions…');

        // Map ML predictions back onto rawRows shape for table display
        const predictions = mlData?.data?.customers || [];
        const mlSummary = mlData?.data?.summary || {};

        // Merge ML predictions with raw rows (match by index)
        const enrichedRows = rawRows.map((row, i) => {
          const pred = predictions[i] || {};
          return {
            ...row,
            _score:   Math.round(pred.riskScore ?? pred.risk_score ?? 0),
            _level:   pred.riskLevel || pred.risk_level || 'Low',
            _factors: (pred.riskFactors || pred.risk_factors || []).map(f =>
              typeof f === 'string' ? f : f.factor || ''
            ).filter(Boolean),
            _confidence:      pred.confidence ?? 0,
            _anomaly:         pred.anomalyDetected ?? false,
            _fraudProbability: pred.fraudProbability ?? 0,
          };
        });

        // Build summary from ML data
        const s = {
          high:   mlSummary.highRisk ?? mlSummary.high_risk_count ?? 0,
          medium: mlSummary.mediumRisk ?? mlSummary.medium_risk_count ?? 0,
          low:    mlSummary.lowRisk ?? mlSummary.low_risk_count ?? 0,
          avgScore: Math.round(mlSummary.avgRiskScore ?? mlSummary.average_risk_score ?? 0),
          topFactorsSorted: [],
        };

        // Build top factors from enriched rows
        const topFactor = {};
        enrichedRows.forEach(r => r._factors.forEach(f => {
          if (f) topFactor[f] = (topFactor[f] || 0) + 1;
        }));
        s.topFactorsSorted = Object.entries(topFactor)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3);

        // Anomalies from ML
        const mlAnomalies = predictions
          .filter(p => p.anomalyDetected || p.anomaly_detected)
          .map(p => ({
            name:  p.name || p.customer_id || '—',
            field: 'ML Anomaly Score',
            value: (p.anomalyScore ?? p.anomaly_score ?? 0).toFixed(4),
          }));

        setEnriched(enrichedRows);
        setAnomalies(mlAnomalies);
        setSummary(s);
        setStep('done');
        setProgress('');

      } else {
        // Fallback: ML service unreachable, use local scoring
        setProgress('ML service unavailable — using local scoring…');
        setTimeout(() => {
          const enrichedRows = rawRows.map(row => {
            const { score, level, factors } = computeRiskScore(row);
            return { ...row, _score: score, _level: level, _factors: factors };
          });
          const numericFields = headers.filter(h =>
            rawRows.some(r => !isNaN(parseFloat(r[h])) && r[h] !== '')
          );
          const allAnomalies = numericFields.flatMap(f => detectAnomalies(rawRows, f));
          const s = buildSummary(enrichedRows);
          setEnriched(enrichedRows);
          setAnomalies(allAnomalies);
          setSummary(s);
          setStep('done');
          setProgress('');
        }, 50);
      }

    } catch (err) {
      console.error('ML analysis failed:', err);
      // Fallback to local scoring silently
      setProgress('Falling back to local scoring…');
      setTimeout(() => {
        const enrichedRows = rawRows.map(row => {
          const { score, level, factors } = computeRiskScore(row);
          return { ...row, _score: score, _level: level, _factors: factors };
        });
        const numericFields = headers.filter(h =>
          rawRows.some(r => !isNaN(parseFloat(r[h])) && r[h] !== '')
        );
        const allAnomalies = numericFields.flatMap(f => detectAnomalies(rawRows, f));
        const s = buildSummary(enrichedRows);
        setEnriched(enrichedRows);
        setAnomalies(allAnomalies);
        setSummary(s);
        setStep('done');
        setProgress('');
      }, 50);
    }
  };
  const handleImport = async () => {
    setImporting(true);
    try {
      const customers = enriched.map(r => ({
        name:             r.name || r.customer_name || r.company || 'Unknown',
        email:            r.email || '',
        segment:          r.segment || 'SMB',
        country:          r.country || 'US',
        account_age_days: parseInt(r.account_age_days || r.age_days || '0') || 0,
      }));
      await customersAPI.bulkImport(customers);
      await riskAPI.scoreAll();
      setImported(true);
      onImportComplete?.();
    } catch (err) {
      setError(err.response?.data?.error || 'Import failed. Check backend.');
    } finally {
      setImporting(false);
    }
  };

  // ─── RENDER ──────────────────────────────────────────────────
  return (
    <div className="space-y-6">

      {/* Drop zone (always visible unless done) */}
      {step === 'idle' && (
        <div
          className="bg-white rounded-2xl border-2 border-dashed border-[#635BFF]/30 hover:border-[#635BFF]/60 p-12 text-center cursor-pointer transition-all"
          onClick={() => fileRef.current?.click()}
        >
          <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFile} />
          <p className="text-5xl mb-4">📂</p>
          <p className="font-semibold text-[#0A2540] mb-1">Drop your CSV here or click to browse</p>
          <p className="text-sm text-[#0A2540]/40 mb-4">Columns: name, email, segment, country, account_age_days</p>
          <p className="text-xs text-[#0A2540]/25">Supports files of any size · PapaParse streaming · AI analysis included</p>
        </div>
      )}

      {/* Error */}
      {step === 'error' && (
        <div className="bg-[#DF1B41]/10 border border-[#DF1B41]/30 rounded-2xl p-5 flex items-start gap-3">
          <span className="text-xl">❌</span>
          <div>
            <p className="font-semibold text-[#DF1B41]">Upload failed</p>
            <p className="text-sm text-[#DF1B41]/70 mt-1">{error}</p>
            <button onClick={reset} className="mt-3 text-xs text-[#DF1B41] underline">Try again</button>
          </div>
        </div>
      )}

      {/* Progress */}
      {progress && (
        <div className="bg-white rounded-2xl p-5 border border-gray-100 flex items-center gap-3">
          <div className="w-4 h-4 rounded-full border-2 border-[#635BFF] border-t-transparent animate-spin" />
          <p className="text-sm text-[#0A2540]/70">{progress}</p>
        </div>
      )}

      {/* Preview table */}
      {(step === 'preview' || step === 'done' || step === 'analyzing') && rawRows.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <p className="font-semibold text-[#0A2540]">
                {step === 'done' ? 'Analyzed Data' : 'Preview'} —{' '}
                <span className="text-[#635BFF]">{rawRows.length.toLocaleString()} rows</span>
              </p>
              <p className="text-xs text-[#0A2540]/40 mt-0.5">{headers.length} columns detected</p>
            </div>
            <div className="flex gap-2">
              {step === 'preview' && (
                <button
                  onClick={runAnalysis}
                  className="px-4 py-2 rounded-full bg-[#635BFF] text-white text-xs font-semibold hover:bg-[#5851E0] transition-all"
                >
                  🧠 Run AI Analysis
                </button>
              )}
              {step === 'done' && !imported && (
                <button
                  onClick={handleImport}
                  disabled={importing}
                  className="px-4 py-2 rounded-full bg-[#0A2540] text-white text-xs font-semibold hover:bg-[#0A2540]/80 transition-all disabled:opacity-60"
                >
                  {importing ? 'Importing…' : '⬆️ Import to Dashboard'}
                </button>
              )}
              {imported && (
                <span className="px-4 py-2 rounded-full bg-[#00D924]/15 text-[#059212] text-xs font-semibold">
                  ✓ Imported
                </span>
              )}
              <button onClick={reset} className="text-xs text-[#0A2540]/40 hover:text-[#0A2540] px-2">✕ Reset</button>
            </div>
          </div>

          <div className="overflow-x-auto max-h-80 overflow-y-auto">
            <table className="w-full text-xs">
              <thead className="sticky top-0 bg-[#F6F9FC]">
                <tr>
                  <th className="px-4 py-2.5 text-left text-[#0A2540]/40 font-medium whitespace-nowrap">#</th>
                  {headers.slice(0, 8).map(h => (
                    <th key={h} className="px-4 py-2.5 text-left text-[#0A2540]/40 font-medium whitespace-nowrap">{h}</th>
                  ))}
                  {step === 'done' && (
                    <>
                      <th className="px-4 py-2.5 text-left text-[#0A2540]/40 font-medium whitespace-nowrap">Risk Score</th>
                      <th className="px-4 py-2.5 text-left text-[#0A2540]/40 font-medium whitespace-nowrap">Level</th>
                      <th className="px-4 py-2.5 text-left text-[#0A2540]/40 font-medium whitespace-nowrap">Factors</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {(step === 'done' ? enriched : rawRows).slice(0, 200).map((row, i) => (
                  <tr key={i} className={`border-t border-gray-50 hover:bg-[#F6F9FC] ${row._level === 'High' ? 'bg-[#DF1B41]/[0.02]' : ''}`}>
                    <td className="px-4 py-2 text-[#0A2540]/30">{i + 1}</td>
                    {headers.slice(0, 8).map(h => (
                      <td key={h} className="px-4 py-2 text-[#0A2540]/70 whitespace-nowrap max-w-[120px] truncate">
                        {row[h] ?? '—'}
                      </td>
                    ))}
                    {step === 'done' && (
                      <>
                        <td className="px-4 py-2 font-bold" style={{ color: RISK_COLORS[row._level] }}>
                          {row._score}
                        </td>
                        <td className="px-4 py-2">
                          <span
                            className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                            style={{ background: RISK_BG[row._level], color: RISK_COLORS[row._level] }}
                          >
                            {row._level}
                          </span>
                        </td>
                        <td className="px-4 py-2 text-[#0A2540]/50 max-w-[180px] truncate">
                          {row._factors.join(', ') || '—'}
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {rawRows.length > 200 && (
              <p className="text-center text-xs text-[#0A2540]/30 py-3">
                Showing first 200 of {rawRows.length.toLocaleString()} rows
              </p>
            )}
          </div>
        </div>
      )}

      {/* AI Summary */}
      {step === 'done' && summary && (
        <div className="grid md:grid-cols-2 gap-6">

          {/* Risk breakdown */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <p className="font-semibold text-[#0A2540] mb-4">🧠 AI Risk Summary</p>
            <div className="grid grid-cols-3 gap-3 mb-5">
              {[
                { label: 'High Risk',   count: summary.high,   color: '#DF1B41' },
                { label: 'Medium Risk', count: summary.medium, color: '#FF7A00' },
                { label: 'Low Risk',    count: summary.low,    color: '#00D924' },
              ].map(b => (
                <div key={b.label} className="text-center rounded-xl p-3" style={{ background: `${b.color}10` }}>
                  <p className="text-2xl font-bold" style={{ color: b.color }}>{b.count}</p>
                  <p className="text-xs text-[#0A2540]/50 mt-1">{b.label}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-sm border-t border-gray-50 pt-4">
              <span className="text-[#0A2540]/50">Average risk score</span>
              <span className="font-bold text-[#0A2540]">{summary.avgScore} / 100</span>
            </div>
            <div className="mt-3">
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${summary.avgScore}%`,
                    background: summary.avgScore >= 75 ? '#DF1B41' : summary.avgScore >= 40 ? '#FF7A00' : '#635BFF',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Top risk factors */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100">
            <p className="font-semibold text-[#0A2540] mb-4">🔍 Top Risk Factors</p>
            <div className="space-y-3">
              {summary.topFactorsSorted.length > 0
                ? summary.topFactorsSorted.map(([factor, count]) => (
                    <div key={factor} className="flex items-center justify-between">
                      <span className="text-sm text-[#0A2540]/70">{factor}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#635BFF] rounded-full"
                            style={{ width: `${Math.min((count / rawRows.length) * 100, 100)}%` }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-[#0A2540]">{count}</span>
                      </div>
                    </div>
                  ))
                : <p className="text-sm text-[#0A2540]/40">No significant risk factors detected.</p>
              }
            </div>

            {/* Key insight */}
            <div className="mt-5 bg-[#F6F9FC] rounded-xl p-4">
              <p className="text-xs font-semibold text-[#0A2540]/50 uppercase tracking-wider mb-2">Key Insight</p>
              <p className="text-sm text-[#0A2540]/70 leading-relaxed">
                {summary.high > rawRows.length * 0.3
                  ? `⚠️ ${Math.round((summary.high / rawRows.length) * 100)}% of uploaded customers are High Risk. Immediate review recommended.`
                  : summary.high > 0
                  ? `${summary.high} customer${summary.high > 1 ? 's' : ''} flagged as High Risk. Review before processing transactions.`
                  : '✅ No high-risk customers detected in this dataset.'}
              </p>
            </div>
          </div>

          {/* Anomalies */}
          {anomalies.length > 0 && (
            <div className="md:col-span-2 bg-white rounded-2xl border border-gray-100 overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <p className="font-semibold text-[#0A2540]">⚡ Statistical Anomalies Detected</p>
                <p className="text-xs text-[#0A2540]/40 mt-1">
                  Rows where a numeric field is more than 2.5 standard deviations from the mean
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#F6F9FC]">
                    <tr>
                      <th className="px-4 py-2.5 text-left text-[#0A2540]/40 font-medium">Customer</th>
                      <th className="px-4 py-2.5 text-left text-[#0A2540]/40 font-medium">Field</th>
                      <th className="px-4 py-2.5 text-left text-[#0A2540]/40 font-medium">Anomalous Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {anomalies.slice(0, 20).map((a, i) => (
                      <tr key={i} className="border-t border-gray-50 hover:bg-[#F6F9FC]">
                        <td className="px-4 py-2 font-medium text-[#0A2540]">{a.name}</td>
                        <td className="px-4 py-2 text-[#FF7A00]">{a.field}</td>
                        <td className="px-4 py-2 font-bold text-[#0A2540]">{a.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Import success */}
      {imported && (
        <div className="bg-[#00D924]/10 border border-[#00D924]/20 rounded-2xl p-5 text-center">
          <p className="text-2xl mb-2">🎉</p>
          <p className="font-semibold text-[#059212]">Import complete!</p>
          <p className="text-sm text-[#059212]/70 mt-1">
            {rawRows.length} customers imported and scored. Switch to Overview to see updated charts.
          </p>
          <button
            onClick={reset}
            className="mt-4 text-xs text-[#059212] underline hover:no-underline"
          >
            Upload another file
          </button>
        </div>
      )}
    </div>
  );
}