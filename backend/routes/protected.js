const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Officer-only route
router.get('/officer-dashboard', auth('officer'), (req, res) => {
  res.json({
    message: `Welcome Officer ${req.user.name}`,
    data: ['Case 1', 'Case 2', 'Case 3']
  });
});

// General authenticated route
router.get('/profile', auth(), (req, res) => {
  res.json({
    user: req.user
  });
});

module.exports = router;
