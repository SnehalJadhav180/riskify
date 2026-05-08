const router = require('express').Router();
const auth = require('../middleware/auth');
const Analysis = require('../models/Analysis');

// GET /api/reports — list completed analyses as reports
router.get('/', auth, async (req, res) => {
  try {
    const reports = await Analysis.find({ userId: req.user.id, status: 'completed' })
      .select('-results')
      .sort({ createdAt: -1 });
    res.json(reports);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/reports/:id — full report with results
router.get('/:id', auth, async (req, res) => {
  try {
    const report = await Analysis.findOne({ _id: req.params.id, userId: req.user.id, status: 'completed' });
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json(report);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;