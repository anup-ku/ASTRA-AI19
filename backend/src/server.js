import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cookieParser from 'cookie-parser';
import { Server } from 'socket.io';
import { env, getAIStatus } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.js';
import authRoutes from './routes/auth.routes.js';
import coreRoutes from './routes/core.routes.js';

await fs.mkdir(path.resolve(env.uploadDir), { recursive: true });

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: env.clientUrl,
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket'],
  allowUpgrades: false,
  pingInterval: 25000,
  pingTimeout: 20000,
});

app.set('io', io);
app.disable('x-powered-by');

app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(cors({
  origin: env.clientUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
}));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
const globalLimiterEnabled = String(process.env.RATE_LIMIT_ENABLED || 'false').toLowerCase() === 'true';
if (globalLimiterEnabled) {
  app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 3000,
    standardHeaders: true,
    legacyHeaders: false,
  }));
}

app.get('/', (_req, res) => {
  res.json({ name: 'JARVIS AI API', version: '1.0.0' });
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'JARVIS API',
    time: new Date().toISOString(),
  });
});

app.get('/api/ready', (_req, res) => {
  res.status(200).json({ success: true, ready: true, time: new Date().toISOString() });
});

app.get('/api/config-status', (_req, res) => {
  res.status(200).json({ success: true, ...getAIStatus() });
});

app.use('/api/auth', authRoutes);
app.use('/api', coreRoutes);

io.on('connection', (socket) => {
  console.log(`JARVIS Socket connected: ${socket.id}`);
  socket.emit('jarvis:status', {
    online: true,
    message: 'JARVIS realtime channel connected',
  });

  socket.on('subscribe:dashboard', () => {
    socket.emit('dashboard:ready', { time: new Date().toISOString() });
  });

  socket.on('disconnect', (reason) => {
    console.log(`JARVIS Socket disconnected: ${socket.id} (${reason})`);
  });
});

app.use(notFound);
app.use(errorHandler);

server.on('error', (error) => {
  console.error('JARVIS server error:', error);
});

server.listen(env.port, env.host, () => {
  console.log(`JARVIS backend: http://${env.host}:${env.port}`);
  console.log(`Health: http://${env.host}:${env.port}/api/health`);
  const status = getAIStatus();
  console.log(`AI provider: ${status.activeProvider} | model: ${status.model} | Gemini key: ${status.geminiKeyLoaded} | OpenAI key: ${status.openaiKeyLoaded} | Web search: ${status.webSearchEnabled}`);
});
