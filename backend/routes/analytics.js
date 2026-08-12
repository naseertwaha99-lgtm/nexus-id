const express = require('express');
const router = express.Router();
const { getAnalytics, ensureDay, incrementDay } = require('../controllers/analyticsController');

router.get('/',  getAnalytics);
router.post('/', ensureDay);
router.put('/',  incrementDay);

module.exports = router;
