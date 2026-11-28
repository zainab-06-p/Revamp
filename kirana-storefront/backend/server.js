import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables FIRST
dotenv.config();

// Import route handlers
import shopsRouter from './routes/shops.js';
import completenessRouter from './routes/completeness.js';
import authRouter from './routes/auth.js';
import ordersRouter from './routes/orders.js';
import appointmentsRouter from './routes/appointments.js';
import reviewsRouter from './routes/reviews.js';
import adminRouter from './routes/admin.js';

// Import middleware
import { corsMiddleware, sanitizeInput, rateLimitMiddleware } from './middleware/auth.js';
import { errorHandler, notFoundHandler, requestLogger } from './middleware/errorHandler.js';

const app = express();

// ============================================================================
// SETUP MIDDLEWARE
// ============================================================================

// Request logging
app.use(requestLogger);

// CORS configuration
const allowedOrigins = (process.env.FRONTEND_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true
  })
);

// Body parser
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ limit: '5mb', extended: true }));

// Security middleware
app.use(sanitizeInput);
app.use(rateLimitMiddleware(100, 60000)); // 100 requests per minute

// ============================================================================
// HEALTH CHECK
// ============================================================================

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// ============================================================================
// API ROUTES
// ============================================================================

// Authentication routes
app.use('/api/auth', authRouter);

// Shop creation/management (existing)
app.use('/api/shops', shopsRouter);
app.use('/api/completeness', completenessRouter);

// Feature routes (new)
app.use('/api/orders', ordersRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/admin', adminRouter);

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 handler
app.use(notFoundHandler);

// Global error handler (must be last)
app.use(errorHandler);

// ============================================================================
// SERVER STARTUP
// ============================================================================

const port = Number(process.env.PORT || 4000);
const server = app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`   Allowed origins: ${allowedOrigins.join(', ')}`);
});

server.on('error', (error) => {
  if (error && error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${port} is already in use. Stop old backend process and restart.`);
    process.exit(1);
  }

  console.error('❌ Server failed to start:', error);
  process.exit(1);
});

function shutdown(signal) {
  console.log(`\n⏸️  Received ${signal} signal. Shutting down gracefully...`);
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });

  setTimeout(() => {
    console.error('❌ Forced shutdown after timeout');
    process.exit(1);
  }, 4000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
