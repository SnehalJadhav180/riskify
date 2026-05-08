const router = require('express').Router();
const ctrl = require('../controllers/alertController');
const auth = require('../middleware/auth');
router.use(auth);
router.get('/', ctrl.list);
router.patch('/:id/resolve', ctrl.resolve);
module.exports = router;