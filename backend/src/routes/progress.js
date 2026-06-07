const express = require('express');
const router = express.Router();
const { getStudentProgress, getRockProgress, saveProgress } = require('../controllers/progressController');

router.get('/:studentId', getStudentProgress);
router.get('/:studentId/rock/:rockSlug', getRockProgress);
router.post('/save', saveProgress);

module.exports = router;
