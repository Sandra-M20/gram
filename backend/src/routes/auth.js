import { Router } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';
import { sendOTP, verifyOTP } from '../services/otpService.js';

const router = Router();

const signToken = (user) =>
  jwt.sign({ id: user._id, name: user.name, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

// POST /api/auth/send-otp
router.post('/send-otp', async (req, res) => {
  try {
    const { identifier, type, purpose = 'registration' } = req.body;
    
    if (!identifier || !type) {
      return res.status(400).json({ message: 'Identifier and type required' });
    }

    // Check if user exists for login
    if (purpose === 'login') {
      const user = await User.findOne({ 
        $or: [{ phone: identifier }, { email: identifier }] 
      });
      if (!user) {
        return res.status(400).json({ message: 'User not found' });
      }
    }

    const result = await sendOTP(identifier, type, purpose);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'Failed to send OTP', error: error.message });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  try {
    const { identifier, otp, purpose = 'registration' } = req.body;
    
    if (!identifier || !otp) {
      return res.status(400).json({ message: 'Identifier and OTP required' });
    }

    const result = await verifyOTP(identifier, otp, purpose);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: 'OTP verification failed', error: error.message });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, phone, email, password, role, otpVerified } = req.body;
    
    console.log('🔵 Registration attempt:', { name, phone, email, role });
    
    // Check if OTP was verified (optional but recommended)
    if (process.env.REQUIRE_OTP_VERIFICATION === 'true' && !otpVerified) {
      return res.status(400).json({ message: 'Please verify OTP first' });
    }

    // Build query conditions
    const conditions = [{ phone }];
    if (email) {
      conditions.push({ email });
    }
    
    const exists = await User.findOne({ $or: conditions });
    console.log('🔍 User exists check:', exists ? `Yes - ${exists.name} (${exists.phone})` : 'No');
    
    if (exists) {
      console.log('❌ Registration blocked - user exists');
      return res.status(400).json({ message: 'Phone or email already registered' });
    }
    
    const user = await User.create({ name, phone, email, password, role: role || 'citizen' });
    console.log('✅ User created:', user.name, user.phone);
    const token = signToken(user);
    res.json({ token, user: { id: user._id, name: user.name, role: user.role, email: user.email } });
  } catch (e) {
    console.error('❌ Registration error:', e);
    res.status(500).json({ message: e.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    console.log('🔵 Login request received');
    console.log('   Headers:', req.headers);
    console.log('   Body:', req.body);
    console.log('   Body type:', typeof req.body);
    
    const { phone, password, otpVerified } = req.body;
    console.log('🔵 Login attempt:', { 
      phone, 
      phoneType: typeof phone,
      password: password ? '***' : undefined,
      passwordLength: password?.length,
      passwordType: typeof password
    });
    
    if (!phone || !password) {
      console.log('❌ Missing phone or password');
      return res.status(400).json({ message: 'Phone and password are required' });
    }
    
    const user = await User.findOne({ phone });
    if (!user) {
      console.log('❌ User not found:', phone);
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    console.log('✅ User found:', { name: user.name, role: user.role });
    const ok = await user.comparePassword(password);
    console.log('🔐 Password comparison result:', ok);
    
    if (!ok) {
      console.log('❌ Password mismatch for user:', phone);
      return res.status(400).json({ message: 'Invalid credentials' });
    }
    
    const token = signToken(user);
    console.log('✅ Login successful:', { name: user.name, role: user.role });
    res.json({ token, user: { id: user._id, name: user.name, role: user.role, email: user.email } });
  } catch (e) {
    console.error('❌ Login error:', e);
    res.status(500).json({ message: e.message });
  }
});

// GET /api/auth/profile
router.get('/profile', auth, async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.json(user);
});

// DEBUG: Test endpoint
router.get('/debug/test', (req, res) => {
  res.json({ message: 'Auth API is working!', timestamp: new Date() });
});

// DEBUG: Check user exists (REMOVE IN PRODUCTION)
router.get('/debug/user/:phone', async (req, res) => {
  try {
    const user = await User.findOne({ phone: req.params.phone });
    if (!user) return res.json({ exists: false });
    res.json({ 
      exists: true, 
      name: user.name, 
      role: user.role,
      passwordLength: user.password.length,
      passwordStartsWith: user.password.substring(0, 7)
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

export default router;
