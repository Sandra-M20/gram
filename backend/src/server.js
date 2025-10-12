// server.js
import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import compression from 'compression';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { connectDB } from './config/db.js';
import { ensureDirectories } from './utils/ensureDirectories.js';

// Import all routes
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

// Load environment variables
dotenv.config();

const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || '*',
    credentials: true
  }
});

// Make io globally accessible (for notifications)
global.io = io;

// 🔧 Middleware setup
app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || '*', credentials: true }));
app.use(compression()); // GZIP compression for faster response
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

// 🧠 Socket.IO event handling
io.on('connection', (socket) => {
  console.log('🟢 Client connected:', socket.id);

  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`👤 User ${userId} joined their room`);
  });

  socket.on('disconnect', () => {
    console.log('🔴 Client disconnected:', socket.id);
  });
});

// 🌐 Basic API routes
app.get('/', (req, res) =>
  res.json({
    message: 'GramConnect API running with AI & Real-time features',
    status: 'online',
    timestamp: new Date(),
  })
);

app.get('/health', (req, res) =>
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    uptime: process.uptime(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  })
);

// 📦 Application Routes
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

// 🧾 Port setup
const PORT = process.env.PORT || 5000;

// Ensure upload directories exist
ensureDirectories();

// ⚡ Prevent multiple server instances
if (global.serverInstance) {
  console.log('⚠️ Server already running, skipping startup');
  process.exit(0);
}

// 🚀 Start the server
const startServer = async () => {
  let dbConnected = false;

  try {
    await connectDB(); // Connect to MongoDB
    console.log('✅ Database connected successfully');
    dbConnected = true;
  } catch (err) {
    console.error('❌ Failed to connect DB:', err.message);
    console.log('⚠️ Starting server without database connection...');
  }

  // Helper to find an available port
  const findPort = (port) => {
    return new Promise((resolve) => {
      const server = httpServer.listen(port, () => {
        global.serverInstance = server;
        console.log(`🚀 Server running on port ${port}${dbConnected ? '' : ' (NO DATABASE)'}`);
        console.log(`📡 Socket.IO enabled for real-time features`);
        console.log(`🤖 AI Chatbot ready (Coco)`);
        console.log(`📁 Upload directories ready`);
        if (!dbConnected) {
          console.log('⚠️ Database features limited until connection is fixed');
          console.log('💡 To fix database: Update MONGO_URI in .env to MongoDB Atlas connection string');
        }
        console.log('\n✨ Server is ready to accept connections!');
        resolve(server);
      });

      server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          console.log(`⚠️ Port ${port} is busy, trying port ${port + 1}...`);
          findPort(port + 1).then(resolve);
        } else {
          console.error('❌ Server error:', err);
          process.exit(1);
        }
      });
    });
  };

  await findPort(PORT);
};

// Start the backend server
startServer().catch((err) => {
  console.error('💥 Failed to start server:', err);
  process.exit(1);
});
