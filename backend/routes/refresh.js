const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const auth = require('../middleware/auth');

router.post('/refresh-token', auth(), (req, res) => {
  try {
    const newToken = jwt.sign(
      { 
        userId: req.user.userId,
        role: req.user.role,
        name: req.user.name
      },
      process.env.JWT_SECRET || 'your_fallback_secret',
      { expiresIn: '8h' }
    );

    res.json({ 
      success: true,
      token: newToken
    });
  } catch (err) {
    res.status(401).json({ 
      error: 'Token refresh failed',
      solution: 'Please login again'
    });
  }
});

module.exports = router;
