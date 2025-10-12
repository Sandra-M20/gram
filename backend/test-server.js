import express from 'express';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ 
    message: 'GramConnect API Test Server Running!', 
    timestamp: new Date(),
    env: {
      PORT: process.env.PORT,
      MONGO_URI: process.env.MONGO_URI ? 'SET' : 'NOT SET',
      JWT_SECRET: process.env.JWT_SECRET ? 'SET' : 'NOT SET'
    }
  });
});

app.get('/api/auth/debug/test', (req, res) => {
  res.json({ message: 'Auth API is working!', timestamp: new Date() });
});

app.listen(PORT, () => {
  console.log(`🚀 Test Server running on port ${PORT}`);
  console.log(`📡 Environment check complete`);
});
