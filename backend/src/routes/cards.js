const express = require('express');
const router = express.Router();
const { getStudentCards, unlockMysteryCard } = require('../controllers/cardController');

router.get('/:studentId', getStudentCards);
router.post('/mystery', unlockMysteryCard);

module.exports = router;
