import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import complaintRoutes from './routes/complaintRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import feedbackRoutes from './routes/feedbackRoutes.js';

const app = express();
export default app;
const port = Number(process.env.PORT) || 5000;
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim()).filter(Boolean);

app.disable('x-powered-by');
app.use(cors({ origin: allowedOrigins, credentials: false }));
app.use(express.json({ limit: '32kb' }));
app.use((request, response, next) => {
  if (['POST', 'PUT', 'PATCH'].includes(request.method) && (request.body === null || typeof request.body !== 'object' || Array.isArray(request.body))) {
    return response.status(400).json({ success: false, message: 'Request body must be a JSON object.' });
  }
  return next();
});
app.use('/api/auth', authRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/feedback', feedbackRoutes);

// Health check API
app.get('/api/health', (_request, response) => {
  response.json({
    status: 'ok',
    service: 'jharkhand-civicguard-api'
  });
});

// Complaint routes
app.use('/api/complaints', complaintRoutes);

// AI routes
app.use('/api/ai', aiRoutes);

app.use((_request, response) => response.status(404).json({ success: false, message: 'API route not found.' }));
app.use((error, _request, response, _next) => {
  if (error.type === 'entity.too.large') return response.status(413).json({ success: false, message: 'Request body is too large.' });
  if (error instanceof SyntaxError && 'body' in error) return response.status(400).json({ success: false, message: 'Request body must be valid JSON.' });
  console.error('Unhandled API error:', error.message);
  return response.status(500).json({ success: false, message: 'An unexpected server error occurred.' });
});

// Connect MongoDB first, then start server
const start = async () => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must be configured with at least 32 characters.');
  }
  await connectDB();
  app.listen(port, () => console.log(`CivicGuard API listening on port ${port}`));
};

if (process.env.NODE_ENV !== 'test') {
  start().catch((error) => {
    console.error('API startup failed:', error.message);
    process.exit(1);
  });
}
