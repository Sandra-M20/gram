import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import compression from 'compression';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { connectDB } from './config/db-fixed.js';
import { ensureDirectories } from './utils/ensureDirectories.js';

// Import routes
import authRoutes from './routes/auth.js';
import jobRoutes from './routes/jobRoutes.js';
import wasteRoutes from './routes/wasteRoutes.js';
import buildingPermitRoutes from './routes/buildingPermits.js';
import complaintRoutes from './routes/complaintRoutes.js';
import adminRoutes from './routes/admin.js';
import calamityRoutes from './routes/calamity.js';
import certificateRoutes from './routes/certificates.js';
import paymentRoutes from './routes/payments.js';
import chatbotRoutes from './routes/chatbot.js';
import notificationRoutes from './routes/notifications.js';
import weatherRoutes from './routes/weatherRoutes.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || '*',
    credentials: true
  }
});

// Make io accessible globally for notifications
global.io = io;

app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || '*', credentials: true }));
app.use(compression()); // Enable gzip compression
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('👤 Client connected:', socket.id);

  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`👤 User ${userId} joined their room`);
  });

  socket.on('disconnect', () => {
    console.log('👤 Client disconnected:', socket.id);
  });
});

app.get('/', (req, res) => res.json({ 
  message: 'GramConnect API running with AI & Real-time features',
  status: 'online',
  timestamp: new Date(),
  database: global.dbConnected ? 'connected' : 'disconnected'
}));

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    database: global.dbConnected ? 'connected' : 'disconnected',
    uptime: process.uptime()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/waste', wasteRoutes);
app.use('/api/building-permits', buildingPermitRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/calamity', calamityRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/weather', weatherRoutes);

const PORT = process.env.PORT || 5000;

// Ensure upload directories exist
ensureDirectories();

// Connect to database (non-blocking)
connectDB().then((connected) => {
  global.dbConnected = connected;
  if (connected) {
    console.log('✅ Database connected - Full functionality available');
  } else {
    console.log('⚠️ Running without database - Limited functionality');
  }
}).catch((err) => {
  console.error('❌ Database connection failed:', err.message);
  global.dbConnected = false;
});

// Start server regardless of database status
httpServer.listen(PORT, () => {
  console.log('\n🚀 ================================');
  console.log(`🚀 GramConnect Server Started!`);
  console.log(`🚀 Port: ${PORT}`);
  console.log(`🚀 Socket.IO: Enabled`);
  console.log(`🚀 Time: ${new Date().toLocaleString()}`);
  console.log('🚀 ================================\n');
  
  console.log('📡 Available endpoints:');
  console.log('   GET  / - Server status');
  console.log('   GET  /health - Health check');
  console.log('   POST /api/auth/login - User login');
  console.log('   POST /api/auth/register - User registration');
  console.log('   GET  /api/building-permits - List permits');
  console.log('\n✨ Server is ready to accept connections!');
  
  if (!global.dbConnected) {
    console.log('\n⚠️ IMPORTANT: Database not connected');
    console.log('   To fix this, update your .env file:');
    console.log('   MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/gramconnect');
  }
});
