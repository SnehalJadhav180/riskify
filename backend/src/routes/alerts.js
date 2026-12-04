const router = require('express').Router();
const auth = require('../middleware/auth');
const Alert = require('../models/Alert');

// GET /api/alerts
router.get('/', auth, async (req, res) => {
  try {
    const alerts = await Alert.find({ userId: req.user.id })
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(alerts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/alerts/:id/read
router.patch('/:id/read', auth, async (req, res) => {
  try {
    const alert = await Alert.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      { read: true },
      { new: true }
    );
    if (!alert) return res.status(404).json({ message: 'Alert not found' });
    res.json(alert);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/alerts/read-all
router.patch('/read-all', auth, async (req, res) => {
  try {
    await Alert.updateMany({ userId: req.user.id, read: false }, { read: true });
    res.json({ message: 'All alerts marked as read' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/alerts/unread-count
router.get('/unread-count', auth, async (req, res) => {
  try {
    const count = await Alert.countDocuments({ userId: req.user.id, read: false });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;