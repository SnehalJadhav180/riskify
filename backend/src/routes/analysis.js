const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { parse } = require('csv-parse/sync');
const axios = require('axios');
const auth = require('../middleware/auth');
const Analysis = require('../models/Analysis');
const Alert = require('../models/Alert');

// Multer setup
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.csv', '.json'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Only CSV and JSON files allowed'));
  },
});

// Helper: parse uploaded file → array of records
function parseFile(filePath, originalName) {
  const ext = path.extname(originalName).toLowerCase();
  const content = fs.readFileSync(filePath, 'utf8');
  if (ext === '.json') {
    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? parsed : parsed.data || parsed.records || [parsed];
  }
  // CSV
  return parse(content, { columns: true, skip_empty_lines: true, trim: true });
}

// Helper: call ML service
async function callMLService(records) {
  const mlUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';
  const response = await axios.post(`${mlUrl}/predict`, { records }, { timeout: 120000 });
  return response.data;
}

// Helper: generate alerts from results
async function generateAlerts(userId, analysisId, summary) {
  const alerts = [];
  if (summary.critical > 0) {
    alerts.push({
      userId, analysisId,
      type: 'CRITICAL_RISK',
      severity: 'CRITICAL',
      message: `${summary.critical} records classified as CRITICAL risk`,
      details: { count: summary.critical },
    });
  }
  if (summary.high > 0) {
    alerts.push({
      userId, analysisId,
      type: 'HIGH_RISK',
      severity: 'HIGH',
      message: `${summary.high} records classified as HIGH risk`,
      details: { count: summary.high },
    });
  }
  if (alerts.length > 0) await Alert.insertMany(alerts);
}

// POST /api/analysis/upload — upload dataset + run ML
router.post('/upload', auth, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  const analysis = await Analysis.create({
    userId: req.user.id,
    name: req.body.name || req.file.originalname,
    fileName: req.file.originalname,
    status: 'processing',
  });

  // Respond immediately with analysis id, process async
  res.status(202).json({ message: 'Analysis started', analysisId: analysis._id });

  // Async processing
  (async () => {
    try {
      const records = parseFile(req.file.path, req.file.originalname);
      analysis.totalRecords = records.length;
      await analysis.save();

      // Call ML
      const mlResult = await callMLService(records);

      const results = mlResult.predictions.map((p, i) => ({
        features: records[i],
        riskScore: p.risk_score,
        riskLevel: p.risk_level,
        confidence: p.confidence,
      }));

      const summary = { low: 0, medium: 0, high: 0, critical: 0, avgScore: 0 };
      let totalScore = 0;
      results.forEach(r => {
        const lvl = r.riskLevel.toLowerCase();
        if (summary[lvl] !== undefined) summary[lvl]++;
        totalScore += r.riskScore;
      });
      summary.avgScore = results.length ? +(totalScore / results.length).toFixed(2) : 0;

      analysis.results = results;
      analysis.summary = summary;
      analysis.status = 'completed';
      analysis.completedAt = new Date();

      // Build risk trend (group by date if timestamp field exists, else use today)
      const now = new Date().toISOString().split('T')[0];
      analysis.riskTrend = [{ date: now, avgScore: summary.avgScore, count: results.length }];

      await analysis.save();
      await generateAlerts(req.user.id, analysis._id, summary);

      // Cleanup uploaded file
      fs.unlink(req.file.path, () => {});
    } catch (err) {
      console.error('Analysis processing error:', err.message);
      analysis.status = 'failed';
      analysis.error = err.message;
      await analysis.save();
    }
  })();
});

// POST /api/analysis/score-all — re-score all completed analyses
router.post('/score-all', auth, async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user.id, status: 'completed' });
    res.json({ message: `Re-scoring ${analyses.length} analyses`, count: analyses.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/analysis — list user's analyses
router.get('/', auth, async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user.id })
      .select('-results')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json(analyses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/analysis/:id — get single analysis with results
router.get('/:id', auth, async (req, res) => {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, userId: req.user.id });
    if (!analysis) return res.status(404).json({ message: 'Analysis not found' });
    res.json(analysis);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/analysis/:id/status — poll status
router.get('/:id/status', auth, async (req, res) => {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, userId: req.user.id })
      .select('status summary totalRecords error completedAt');
    if (!analysis) return res.status(404).json({ message: 'Not found' });
    res.json(analysis);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;