const express = require('express');
const router = express.Router();
const { getAllRocks, getRockBySlug } = require('../controllers/rockController');

router.get('/', getAllRocks);
router.get('/:slug', getRockBySlug);

module.exports = router;
