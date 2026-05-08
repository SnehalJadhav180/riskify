const router = require('express').Router();
const auth = require('../middleware/auth');
const Analysis = require('../models/Analysis');

// GET /api/analytics/overview
router.get('/overview', auth, async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user.id, status: 'completed' })
      .select('summary totalRecords createdAt riskTrend');

    if (!analyses.length) {
      return res.json({
        totalAnalyses: 0,
        totalRecords: 0,
        riskBreakdown: { low: 0, medium: 0, high: 0, critical: 0 },
        avgRiskScore: 0,
        riskTrend: [],
      });
    }

    const breakdown = { low: 0, medium: 0, high: 0, critical: 0 };
    let totalRecords = 0;
    let scoreSum = 0;
    let scoreCount = 0;

    // Build trend: aggregate riskTrend arrays across all analyses
    const trendMap = {};

    analyses.forEach(a => {
      breakdown.low += a.summary.low || 0;
      breakdown.medium += a.summary.medium || 0;
      breakdown.high += a.summary.high || 0;
      breakdown.critical += a.summary.critical || 0;
      totalRecords += a.totalRecords || 0;
      if (a.summary.avgScore) { scoreSum += a.summary.avgScore; scoreCount++; }

      (a.riskTrend || []).forEach(t => {
        if (!trendMap[t.date]) trendMap[t.date] = { date: t.date, scores: [], count: 0 };
        trendMap[t.date].scores.push(t.avgScore);
        trendMap[t.date].count += t.count;
      });
    });

    const riskTrend = Object.values(trendMap)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(t => ({
        date: t.date,
        avgScore: +(t.scores.reduce((s, v) => s + v, 0) / t.scores.length).toFixed(2),
        count: t.count,
      }));

    res.json({
      totalAnalyses: analyses.length,
      totalRecords,
      riskBreakdown: breakdown,
      avgRiskScore: scoreCount ? +(scoreSum / scoreCount).toFixed(2) : 0,
      riskTrend,
    });
  } catch (err) {
    console.error('Analytics overview error:', err);
    res.status(500).json({ message: err.message });
  }
});

// GET /api/analytics/trend — last N analyses risk trend
router.get('/trend', auth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 30;
    const analyses = await Analysis.find({ userId: req.user.id, status: 'completed' })
      .select('summary createdAt name')
      .sort({ createdAt: -1 })
      .limit(limit);

    const trend = analyses.reverse().map(a => ({
      date: a.createdAt.toISOString().split('T')[0],
      name: a.name,
      avgScore: a.summary.avgScore || 0,
      high: a.summary.high || 0,
      critical: a.summary.critical || 0,
      total: a.totalRecords || 0,
    }));

    res.json(trend);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/analytics/breakdown — risk level breakdown for charts
router.get('/breakdown', auth, async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user.id, status: 'completed' })
      .select('summary');

    const breakdown = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
    analyses.forEach(a => {
      breakdown.LOW += a.summary.low || 0;
      breakdown.MEDIUM += a.summary.medium || 0;
      breakdown.HIGH += a.summary.high || 0;
      breakdown.CRITICAL += a.summary.critical || 0;
    });

    const total = Object.values(breakdown).reduce((s, v) => s + v, 0);
    const result = Object.entries(breakdown).map(([level, count]) => ({
      level,
      count,
      percentage: total ? +((count / total) * 100).toFixed(1) : 0,
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;