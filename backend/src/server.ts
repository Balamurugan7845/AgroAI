import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { config } from './config/env';
import { apiV1Router } from './routes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors({
  origin: true,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
}));

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(morgan('dev'));

// Mount API v1 router and /api alias
app.use('/api/v1', apiV1Router);
app.use('/api', apiV1Router);

app.get('/', (req, res) => {
  res.json({
    service: 'AgroAI Enterprise API Service',
    status: 'online',
    version: '2.4.0',
    api_v1: '/api/v1',
    docs: '/api/v1/health',
  });
});

app.use(errorHandler);

const server = app.listen(config.PORT, () => {
  console.log(`[AgroAI API] Server running on http://localhost:${config.PORT} (PID: ${process.pid})`);
});

process.on('SIGTERM', () => {
  console.log('[AgroAI API] SIGTERM received, closing HTTP server...');
  server.close(() => {
    console.log('[AgroAI API] HTTP server closed.');
    process.exit(0);
  });
});

export default app;
