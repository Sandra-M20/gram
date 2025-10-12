const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Login route with JWT
router.post('/login', async (req, res) => {
  try {
    const { phone, password } = req.body;
    
    // Validation
    if (!phone || !password) {
      return res.status(400).json({ 
        error: 'Phone and password are required',
        field: !phone ? 'phone' : 'password'
      });
    }

    // Find user
    const user = await User.findOne({ phone });
    if (!user) {
      return res.status(400).json({ 
        error: 'Invalid credentials',
        solution: 'Check your phone number or register first'
      });
    }

    // Verify password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ 
        error: 'Invalid credentials',
        solution: 'Check your password or use password reset'
      });
    }

    // Generate JWT
    const token = jwt.sign(
      { 
        userId: user._id, 
        role: user.role,
        name: user.name
      },
      process.env.JWT_SECRET || 'your_fallback_secret',
      { expiresIn: '8h' }
    );

    // Successful response
    res.json({
      success: true,
      token,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
        phone: user.phone
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ 
      error: 'Authentication failed',
      details: err.message
    });
  }
});

module.exports = router;
