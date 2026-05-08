const router = require('express').Router();

const {
  analyzeCustomer
} = require('../controllers/riskController');

router.post('/analyze', analyzeCustomer);

module.exports = router;