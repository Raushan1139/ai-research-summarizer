import express from 'express';
import cors from 'cors';
import path from 'path';
import { config } from './config/index.js';
import { connectMongo, isUsingMemoryFallback } from './db/mongo.js';
import apiRouter from './routes/index.js';

const app = express();

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve uploaded PDFs for in-browser PDF reader
app.use('/uploads', express.static(config.uploadDir));

// System Health Check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    service: 'PaperMind API Gateway',
    timestamp: new Date().toISOString(),
    database: isUsingMemoryFallback() ? 'in-memory-vector-proxy' : 'mongodb-live',
    port: config.port
  });
});

// Mount /api/v1
app.use('/api/v1', apiRouter);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[API Gateway Error]:', err);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      timestamp: new Date().toISOString()
    }
  });
});

export async function startServer() {
  await connectMongo();
  return app.listen(config.port, () => {
    console.log(`[PaperMind API] Running at http://localhost:${config.port}`);
    console.log(`[PaperMind API] Endpoints available at http://localhost:${config.port}/api/v1`);
  });
}

// Only start if executed directly via node/tsx
const isMain = process.argv[1] && (process.argv[1].endsWith('server.ts') || process.argv[1].endsWith('server.js'));
if (isMain && process.env.NODE_ENV !== 'test') {
  startServer().catch(err => {
    console.error('[Server Fatal]:', err);
    process.exit(1);
  });
}

export default app;
