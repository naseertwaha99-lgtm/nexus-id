const express = require('express');
const router = express.Router();
const { getLinks, clickLink } = require('../controllers/linksController');

router.get('/',          getLinks);
router.post('/:id/click', clickLink);

module.exports = router;
