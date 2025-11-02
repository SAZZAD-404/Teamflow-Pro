/**
 * Verification script for core API infrastructure
 * Checks that all middleware and utilities are properly configured
 */

import { logger } from '../utils/logger';

interface VerificationResult {
  component: string;
  status: 'OK' | 'ERROR';
  message: string;
}

const results: VerificationResult[] = [];

const verify = (component: string, check: () => boolean, successMsg: string, errorMsg: string) => {
  try {
    if (check()) {
      results.push({ component, status: 'OK', message: successMsg });
      logger.info(`✓ ${component}: ${successMsg}`);
    } else {
      results.push({ component, status: 'ERROR', message: errorMsg });
      logger.error(`✗ ${component}: ${errorMsg}`);
    }
  } catch (error) {
    results.push({ component, status: 'ERROR', message: `Exception: ${error}` });
    logger.error(`✗ ${component}: Exception - ${error}`);
  }
};

const runVerification = async () => {
  logger.info('Starting infrastructure verification...\n');

  // Check middleware files
  verify(
    'Rate Limiter Middleware',
    () => {
      const { loginRateLimiter, apiRateLimiter, trackingRateLimiter } = require('../middleware/rateLimiter.middleware');
      return loginRateLimiter && apiRateLimiter && trackingRateLimiter;
    },
    'All rate limiters configured',
    'Rate limiters not properly configured'
  );

  verify(
    'Request Logger Middleware',
    () => {
      const { requestLogger, errorRequestLogger } = require('../middleware/requestLogger.middleware');
      return requestLogger && errorRequestLogger;
    },
    'Request loggers configured',
    'Request loggers not properly configured'
  );

  verify(
    'CORS Middleware',
    () => {
      const { corsMiddleware, corsOptions } = require('../middleware/cors.middleware');
      return corsMiddleware && corsOptions;
    },
    'CORS configured',
    'CORS not properly configured'
  );

  verify(
    'Error Handler Middleware',
    () => {
      const { errorHandler, notFoundHandler, AppError, createError, asyncHandler } = require('../middleware/errorHandler.middleware');
      return errorHandler && notFoundHandler && AppError && createError && asyncHandler;
    },
    'Error handling configured',
    'Error handling not properly configured'
  );

  verify(
    'Security Middleware',
    () => {
      const { setSecurityHeaders, sanitizeRequest, preventParameterPollution } = require('../middleware/security.middleware');
      return setSecurityHeaders && sanitizeRequest && preventParameterPollution;
    },
    'Security middleware configured',
    'Security middleware not properly configured'
  );

  verify(
    'Validation Middleware',
    () => {
      const { validateRequest, validateQuery, validateParams } = require('../middleware/validation.middleware');
      return validateRequest && validateQuery && validateParams;
    },
    'Validation middleware configured',
    'Validation middleware not properly configured'
  );

  // Check utilities
  verify(
    'Validation Schemas',
    () => {
      const schemas = require('../utils/validationSchemas');
      return schemas.loginSchema && schemas.registerSchema && schemas.createOfferSchema;
    },
    'Validation schemas defined',
    'Validation schemas not properly defined'
  );

  verify(
    'Sanitization Utilities',
    () => {
      const { sanitizeString, sanitizeObject, sanitizeEmail, sanitizeUrl } = require('../utils/sanitization');
      return sanitizeString && sanitizeObject && sanitizeEmail && sanitizeUrl;
    },
    'Sanitization utilities configured',
    'Sanitization utilities not properly configured'
  );

  verify(
    'Logger',
    () => {
      const { logger } = require('../utils/logger');
      return logger && logger.info && logger.error && logger.warn;
    },
    'Logger configured',
    'Logger not properly configured'
  );

  // Check environment variables
  verify(
    'Environment Variables',
    () => {
      return process.env.JWT_SECRET !== undefined;
    },
    'Required environment variables set',
    'Missing required environment variables (JWT_SECRET)'
  );

  // Summary
  logger.info('\n' + '='.repeat(60));
  logger.info('VERIFICATION SUMMARY');
  logger.info('='.repeat(60));

  const okCount = results.filter(r => r.status === 'OK').length;
  const errorCount = results.filter(r => r.status === 'ERROR').length;

  logger.info(`Total Checks: ${results.length}`);
  logger.info(`Passed: ${okCount}`);
  logger.info(`Failed: ${errorCount}`);

  if (errorCount === 0) {
    logger.info('\n✓ All infrastructure components verified successfully!');
    process.exit(0);
  } else {
    logger.error('\n✗ Some infrastructure components failed verification');
    logger.error('Please check the errors above and fix them');
    process.exit(1);
  }
};

// Run verification
runVerification().catch(error => {
  logger.error('Verification script failed:', error);
  process.exit(1);
});
