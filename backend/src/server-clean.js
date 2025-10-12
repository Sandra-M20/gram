// src/server-clean.js
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url'; 
import { dirname } from 'path';
import net from 'net';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
app.use(cors({ 
  origin: 'http://localhost:5173',
  credentials: true
}));

// Dynamic port finder
const findAvailablePort = (startPort) => {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.unref();
    server.on('error', () => resolve(findAvailablePort(startPort + 1)));
    server.listen(startPort, () => {
      server.close(() => resolve(startPort));
    });
  });
};

const startServer = async () => {
  const PORT = await findAvailablePort(5000);
  app.listen(PORT, () => {
    console.log(`Server (clean) running on port ${PORT}`);
  });
};

startServer().catch(err => {
  console.error('Server startup failed:', err);
  process.exit(1);
});