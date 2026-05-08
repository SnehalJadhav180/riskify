const router = require('express').Router();
const ctrl = require('../controllers/dashboardController');
const auth = require('../middleware/auth');
router.get('/stats', auth, ctrl.stats);
module.exports = router;