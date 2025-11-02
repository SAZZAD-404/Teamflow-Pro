import express, { Application } from 'express';
import helmet from 'helmet';
import dotenv from 'dotenv';
import cookieParser from 'cookie-parser';
import { logger } from './utils/logger';
import { connectDatabase } from './config/database';
import { migrationRunner } from './migrations/register';
import './models'; // Import models to register associations

// Load environment variables
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 5000;

// Import middleware
import { corsMiddleware } from './middleware/cors.middleware';
import { requestLogger, errorRequestLogger } from './middleware/requestLogger.middleware';
import { apiRateLimiter } from './middleware/rateLimiter.middleware';
import { 
  setSecurityHeaders, 
  sanitizeRequest, 
  preventParameterPollution 
} from './middleware/security.middleware';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.middleware';

// Import routes
import authRoutes from './routes/auth.routes';
import publisherDashboardRoutes from './routes/publisherDashboard.routes';
import publisherOfferRoutes from './routes/publisherOffer.routes';
import publisherReportRoutes from './routes/publisherReport.routes';
import paymentRoutes from './routes/payment.routes';
import trackingToolsRoutes from './routes/trackingTools.routes';

/**
 * Middleware Stack
 * Order is important for proper request processing
 */

// 1. Security headers (helmet + custom)
app.use(helmet({
  contentSecurityPolicy: false, // We set custom CSP
  crossOriginEmbedderPolicy: false
}));
app.use(setSecurityHeaders);

// 2. CORS configuration
app.use(corsMiddleware);

// 3. Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// 4. Request sanitization
app.use(sanitizeRequest);
app.use(preventParameterPollution);

// 5. Request logging
app.use(requestLogger);

// 6. Rate limiting (global)
app.use('/api', apiRateLimiter);

/**
 * Health check endpoints
 * These should not be rate limited or logged extensively
 */
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.get('/ready', (req, res) => {
  res.status(200).json({ 
    status: 'ready', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

/**
 * API Routes
 */
app.get('/api/v1', (req, res) => {
  res.json({ 
    message: 'CPA Affiliate Network API v1',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Mount API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/publisher/dashboard', publisherDashboardRoutes);
app.use('/api/v1/publisher/offers', publisherOfferRoutes);
app.use('/api/v1/publisher/reports', publisherReportRoutes);
app.use('/api/v1/publisher/payments', paymentRoutes);
app.use('/api/v1/publisher/tools', trackingToolsRoutes);

/**
 * Error Handlers
 * Must be registered after all routes
 */
app.use(errorRequestLogger);
app.use(notFoundHandler);
app.use(errorHandler);

// Initialize database and start server
const startServer = async () => {
  try {
    // Connect to database
    await connectDatabase();
    logger.info('Database connected successfully');

    // Run migrations
    await migrationRunner.runMigrations();
    logger.info('Migrations completed successfully');

    // Start server
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

export default app;
