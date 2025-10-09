import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import morgan from 'morgan';
import compression from 'compression';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { connectDB } from './config/db.js';
import { ensureDirectories } from './utils/ensureDirectories.js';
import authRoutes from './routes/auth.js';
import jobRoutes from './routes/jobRoutes.js';
import wasteRoutes from './routes/wasteRoutes.js';
import buildingPermitRoutes from './routes/buildingPermitRoutes.js';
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
  console.log('Client connected:', socket.id);

  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`User ${userId} joined their room`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

app.get('/', (req, res) => res.send('GramConnect API running with AI & Real-time features'));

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

connectDB().then(() => {
  httpServer.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📡 Socket.IO enabled for real-time features`);
    console.log(`🤖 AI Chatbot ready (Coco)`);
    console.log(`📁 Upload directories ready`);
  });
}).catch((err) => {
  console.error('Failed to connect DB', err);
  process.exit(1);
});
