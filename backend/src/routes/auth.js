const express = require('express');
const router = express.Router();
const { checkStudent, login, register } = require('../controllers/authController');

router.get('/check/:id', checkStudent);
router.post('/login', login);
router.post('/register', register);

module.exports = router;
