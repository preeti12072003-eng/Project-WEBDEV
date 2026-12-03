const express = require('express');
const { directory } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/directory', protect, authorize('donor', 'receiver'), directory);

module.exports = router;