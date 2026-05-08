const router = require('express').Router();
const auth = require('../middleware/auth');
const Segment = require('../models/Segment');
const Analysis = require('../models/Analysis');

// GET /api/segments
router.get('/', auth, async (req, res) => {
  try {
    const segments = await Segment.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(segments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/segments
router.post('/', auth, async (req, res) => {
  try {
    const { name, description, criteria } = req.body;
    if (!name) return res.status(400).json({ message: 'Segment name required' });

    // Count matching records across user's completed analyses
    const analyses = await Analysis.find({ userId: req.user.id, status: 'completed' }).select('results');
    let count = 0;
    analyses.forEach(a => {
      (a.results || []).forEach(r => {
        const lvl = r.riskLevel;
        const score = r.riskScore;
        let match = true;
        if (criteria?.riskLevels?.length && !criteria.riskLevels.includes(lvl)) match = false;
        if (criteria?.minScore !== undefined && score < criteria.minScore) match = false;
        if (criteria?.maxScore !== undefined && score > criteria.maxScore) match = false;
        if (match) count++;
      });
    });

    const segment = await Segment.create({ userId: req.user.id, name, description, criteria, count });
    res.status(201).json(segment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/segments/:id
router.delete('/:id', auth, async (req, res) => {
  try {
    await Segment.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ message: 'Segment deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;