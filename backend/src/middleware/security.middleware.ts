import { Request, Response, NextFunction } from 'express';
import { createError } from './errorHandler.middleware';

/**
 * CSRF token validation middleware
 * Validates CSRF token for state-changing requests
 */
export const csrfProtection = (req: Request, res: Response, next: NextFunction): void => {
  // Skip CSRF check for GET, HEAD, OPTIONS
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) {
    return next();
  }

  const csrfToken = req.headers['x-csrf-token'] as string;
  const csrfCookie = req.cookies?.['csrf-token'];

  // In development, skip CSRF validation
  if (process.env.NODE_ENV === 'development') {
    return next();
  }

  if (!csrfToken || !csrfCookie || csrfToken !== csrfCookie) {
    throw createError.resourceForbidden('Invalid CSRF token');
  }

  next();
};

/**
 * IP whitelist validation middleware
 * Restricts API access to whitelisted IPs
 */
export const ipWhitelist = (whitelist: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const clientIp = req.ip || req.socket.remoteAddress || '';

    // Skip in development
    if (process.env.NODE_ENV === 'development') {
      return next();
    }

    // Check if IP is whitelisted
    const isWhitelisted = whitelist.some(ip => {
      // Support CIDR notation
      if (ip.includes('/')) {
        return isIpInCidr(clientIp, ip);
      }
      return clientIp === ip;
    });

    if (!isWhitelisted) {
      throw createError.resourceForbidden('IP address not whitelisted');
    }

    next();
  };
};

/**
 * Check if IP is in CIDR range
 */
const isIpInCidr = (ip: string, cidr: string): boolean => {
  // Simple CIDR check (can be enhanced with a library like 'ip-cidr')
  const [range, bits] = cidr.split('/');
  const mask = ~(2 ** (32 - parseInt(bits)) - 1);
  
  const ipNum = ipToNumber(ip);
  const rangeNum = ipToNumber(range);
  
  return (ipNum & mask) === (rangeNum & mask);
};

/**
 * Convert IP address to number
 */
const ipToNumber = (ip: string): number => {
  return ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet), 0) >>> 0;
};

/**
 * Content Security Policy headers
 */
export const setSecurityHeaders = (req: Request, res: Response, next: NextFunction): void => {
  // Content Security Policy
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;"
  );

  // X-Content-Type-Options
  res.setHeader('X-Content-Type-Options', 'nosniff');

  // X-Frame-Options
  res.setHeader('X-Frame-Options', 'DENY');

  // X-XSS-Protection
  res.setHeader('X-XSS-Protection', '1; mode=block');

  // Referrer-Policy
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // Permissions-Policy
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');

  next();
};

/**
 * Sanitize request body middleware
 */
export const sanitizeRequest = (req: Request, res: Response, next: NextFunction): void => {
  // Remove null bytes from strings
  if (req.body) {
    req.body = sanitizeObject(req.body);
  }

  if (req.query) {
    req.query = sanitizeObject(req.query);
  }

  if (req.params) {
    req.params = sanitizeObject(req.params);
  }

  next();
};

/**
 * Recursively sanitize object
 */
const sanitizeObject = (obj: any): any => {
  if (typeof obj !== 'object' || obj === null) {
    if (typeof obj === 'string') {
      return obj.replace(/\0/g, '');
    }
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item));
  }

  const sanitized: any = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      sanitized[key] = sanitizeObject(obj[key]);
    }
  }

  return sanitized;
};

/**
 * Prevent parameter pollution
 */
export const preventParameterPollution = (req: Request, res: Response, next: NextFunction): void => {
  // Convert array parameters to single values (take first)
  if (req.query) {
    for (const key in req.query) {
      if (Array.isArray(req.query[key])) {
        req.query[key] = (req.query[key] as string[])[0];
      }
    }
  }

  next();
};
