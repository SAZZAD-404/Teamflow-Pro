import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export interface ApiError extends Error {
  statusCode?: number;
  code?: string;
  details?: any;
}

/**
 * Error codes enum for consistent error handling
 */
export enum ErrorCode {
  // Authentication Errors (401)
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  TOKEN_INVALID = 'TOKEN_INVALID',
  ACCOUNT_SUSPENDED = 'ACCOUNT_SUSPENDED',
  
  // Authorization Errors (403)
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',
  RESOURCE_FORBIDDEN = 'RESOURCE_FORBIDDEN',
  
  // Validation Errors (400)
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_PARAMETERS = 'INVALID_PARAMETERS',
  DUPLICATE_ENTRY = 'DUPLICATE_ENTRY',
  
  // Resource Errors (404)
  RESOURCE_NOT_FOUND = 'RESOURCE_NOT_FOUND',
  
  // Business Logic Errors (422)
  INSUFFICIENT_BALANCE = 'INSUFFICIENT_BALANCE',
  DAILY_CAP_REACHED = 'DAILY_CAP_REACHED',
  OFFER_NOT_APPROVED = 'OFFER_NOT_APPROVED',
  DUPLICATE_CONVERSION = 'DUPLICATE_CONVERSION',
  
  // Rate Limit Errors (429)
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  
  // Server Errors (500)
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR'
}

/**
 * Custom error class for API errors
 */
export class AppError extends Error {
  public statusCode: number;
  public code: string;
  public details?: any;

  constructor(message: string, statusCode: number, code: string, details?: any) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Factory functions for common errors
 */
export const createError = {
  // Authentication errors
  invalidCredentials: (message = 'Invalid email or password') =>
    new AppError(message, 401, ErrorCode.INVALID_CREDENTIALS),
  
  tokenExpired: (message = 'Token has expired') =>
    new AppError(message, 401, ErrorCode.TOKEN_EXPIRED),
  
  tokenInvalid: (message = 'Invalid token') =>
    new AppError(message, 401, ErrorCode.TOKEN_INVALID),
  
  accountSuspended: (message = 'Account has been suspended') =>
    new AppError(message, 401, ErrorCode.ACCOUNT_SUSPENDED),
  
  // Authorization errors
  insufficientPermissions: (message = 'Insufficient permissions to perform this action') =>
    new AppError(message, 403, ErrorCode.INSUFFICIENT_PERMISSIONS),
  
  resourceForbidden: (message = 'Access to this resource is forbidden') =>
    new AppError(message, 403, ErrorCode.RESOURCE_FORBIDDEN),
  
  // Validation errors
  validationError: (message: string, details?: any) =>
    new AppError(message, 400, ErrorCode.VALIDATION_ERROR, details),
  
  invalidParameters: (message = 'Invalid request parameters') =>
    new AppError(message, 400, ErrorCode.INVALID_PARAMETERS),
  
  duplicateEntry: (message = 'Resource already exists') =>
    new AppError(message, 400, ErrorCode.DUPLICATE_ENTRY),
  
  // Resource errors
  notFound: (message = 'Resource not found') =>
    new AppError(message, 404, ErrorCode.RESOURCE_NOT_FOUND),
  
  // Business logic errors
  insufficientBalance: (message = 'Insufficient balance for this operation') =>
    new AppError(message, 422, ErrorCode.INSUFFICIENT_BALANCE),
  
  dailyCapReached: (message = 'Daily conversion cap has been reached') =>
    new AppError(message, 422, ErrorCode.DAILY_CAP_REACHED),
  
  offerNotApproved: (message = 'You are not approved for this offer') =>
    new AppError(message, 422, ErrorCode.OFFER_NOT_APPROVED),
  
  duplicateConversion: (message = 'Conversion has already been recorded') =>
    new AppError(message, 422, ErrorCode.DUPLICATE_CONVERSION),
  
  // Rate limit errors
  rateLimitExceeded: (message = 'Rate limit exceeded') =>
    new AppError(message, 429, ErrorCode.RATE_LIMIT_EXCEEDED),
  
  // Server errors
  internalError: (message = 'An unexpected error occurred') =>
    new AppError(message, 500, ErrorCode.INTERNAL_SERVER_ERROR),
  
  databaseError: (message = 'Database operation failed') =>
    new AppError(message, 500, ErrorCode.DATABASE_ERROR),
  
  externalServiceError: (message = 'External service error') =>
    new AppError(message, 500, ErrorCode.EXTERNAL_SERVICE_ERROR)
};

/**
 * Global error handler middleware
 */
export const errorHandler = (
  err: ApiError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const statusCode = err.statusCode || 500;
  const errorCode = err.code || ErrorCode.INTERNAL_SERVER_ERROR;
  const message = err.message || 'An unexpected error occurred';

  // Log error with appropriate level
  if (statusCode >= 500) {
    logger.error('Server error occurred:', {
      statusCode,
      errorCode,
      message,
      stack: err.stack,
      path: req.path,
      method: req.method,
      ip: req.ip || req.socket.remoteAddress,
      requestId: req.headers['x-request-id']
    });
  } else if (statusCode >= 400) {
    logger.warn('Client error occurred:', {
      statusCode,
      errorCode,
      message,
      path: req.path,
      method: req.method,
      ip: req.ip || req.socket.remoteAddress,
      requestId: req.headers['x-request-id']
    });
  }

  // Send error response
  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message,
      ...(err.details && { details: err.details })
    },
    timestamp: new Date().toISOString(),
    requestId: req.headers['x-request-id'] || 'unknown'
  });
};

/**
 * 404 Not Found handler
 */
export const notFoundHandler = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  res.status(404).json({
    success: false,
    error: {
      code: ErrorCode.RESOURCE_NOT_FOUND,
      message: `Route ${req.method} ${req.path} not found`
    },
    timestamp: new Date().toISOString(),
    requestId: req.headers['x-request-id'] || 'unknown'
  });
};

/**
 * Async error wrapper
 * Wraps async route handlers to catch errors
 */
export const asyncHandler = (fn: Function) => {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
