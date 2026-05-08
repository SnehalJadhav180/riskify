const express = require('express');
const multer = require('multer');
const mlService = require('../services/mlService');

const router = express.Router();

// Use memory storage so we can forward buffer to Python
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

/**
 * POST /api/analysis/upload
 * Upload CSV → ML predictions
 */
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    console.log(`📊 Processing CSV: ${req.file.originalname} (${req.file.size} bytes)`);

    // Send to ML service
    const mlResponse = await mlService.predictFromCSVBuffer(
      req.file.buffer,
      req.file.originalname
    );

    // Transform for frontend
    const result = mlService.transformForFrontend(mlResponse);

    console.log(`✅ Analysis complete: ${result.summary.totalCustomers} customers processed`);
    console.log(`   High: ${result.summary.highRisk}, Medium: ${result.summary.mediumRisk}, Low: ${result.summary.lowRisk}`);

    res.json({
      success: true,
      data: result,
      metadata: {
        filename: req.file.originalname,
        rows_processed: mlResponse.total_rows,
        columns_detected: mlResponse.columns_detected,
        processed_at: new Date().toISOString(),
      }
    });

  } catch (error) {
    console.error('Analysis error:', error.message);
    res.status(500).json({
      error: 'Analysis failed',
      message: error.message,
      hint: 'Ensure ML service is running on port 8000'
    });
  }
});

/**
 * POST /api/analysis/predict
 * JSON payload prediction
 */
router.post('/predict', express.json(), async (req, res) => {
  try {
    const { customers } = req.body;
    if (!customers || !Array.isArray(customers)) {
      return res.status(400).json({ error: 'Provide customers array in request body' });
    }

    const mlResponse = await mlService.predictFromJSON(customers);
    const result = mlService.transformForFrontend(mlResponse);

    res.json({ success: true, data: result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /api/analysis/retrain
 * Retrain ML models
 */
router.post('/retrain', async (req, res) => {
  try {
    const result = await mlService.retrain();
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/analysis/model-info
 * Get current model metadata
 */
router.get('/model-info', async (req, res) => {
  try {
    const info = await mlService.getModelInfo();
    res.json({ success: true, data: info });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/analysis/health
 * Check ML service status
 */
router.get('/health', async (req, res) => {
  try {
    const health = await mlService.checkHealth();
    res.json({ success: true, ml_service: health });
  } catch (error) {
    res.status(503).json({
      success: false,
      error: 'ML Service unavailable',
      message: error.message
    });
  }
});

module.exports = router;