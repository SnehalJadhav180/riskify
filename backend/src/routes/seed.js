const router = require('express').Router();
const auth = require('../middleware/auth');
const Analysis = require('../models/Analysis');
const Alert = require('../models/Alert');

// POST /api/seed — create sample analysis data for dashboard
router.post('/', auth, async (req, res) => {
  try {
    const userId = req.user.id;

    // Generate 6 sample analyses over last 30 days
    const levels = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
    const analyses = [];

    for (let i = 0; i < 6; i++) {
      const date = new Date();
      date.setDate(date.getDate() - (i * 5));
      const dateStr = date.toISOString().split('T')[0];

      const records = Array.from({ length: 50 }, (_, j) => {
        const score = Math.random();
        let level;
        if (score < 0.3) level = 'LOW';
        else if (score < 0.6) level = 'MEDIUM';
        else if (score < 0.85) level = 'HIGH';
        else level = 'CRITICAL';
        return { features: { id: j + 1, value: +(score * 100).toFixed(2) }, riskScore: +score.toFixed(4), riskLevel: level, confidence: +(0.7 + Math.random() * 0.3).toFixed(4) };
      });

      const summary = { low: 0, medium: 0, high: 0, critical: 0, avgScore: 0 };
      let totalScore = 0;
      records.forEach(r => {
        summary[r.riskLevel.toLowerCase()]++;
        totalScore += r.riskScore;
      });
      summary.avgScore = +(totalScore / records.length).toFixed(4);

      analyses.push({
        userId,
        name: `Sample Analysis ${i + 1}`,
        fileName: `sample_data_${i + 1}.csv`,
        status: 'completed',
        totalRecords: records.length,
        results: records,
        summary,
        riskTrend: [{ date: dateStr, avgScore: summary.avgScore, count: records.length }],
        createdAt: date,
        completedAt: date,
      });
    }

    await Analysis.insertMany(analyses);

    // Create sample alerts
    await Alert.insertMany([
      { userId, type: 'HIGH_RISK', severity: 'HIGH', message: 'Sample: 8 HIGH risk records detected', details: { count: 8 }, read: false },
      { userId, type: 'CRITICAL_RISK', severity: 'CRITICAL', message: 'Sample: 3 CRITICAL risk records detected', details: { count: 3 }, read: false },
    ]);

    res.json({ message: 'Seed data created successfully', analysesCreated: analyses.length });
  } catch (err) {
    console.error('Seed error:', err);
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;