import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';
import { UserRole } from '../models/User';
import { logger } from '../utils/logger';

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        email: string;
        role: UserRole;
      };
    }
  }
}

/**
 * Middleware to authenticate JWT token
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'No token provided'
        }
      });
      return;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    try {
      const decoded = authService.verifyToken(token);

      if (decoded.type !== 'access') {
        res.status(401).json({
          success: false,
          error: {
            code: 'TOKEN_INVALID',
            message: 'Invalid token type'
          }
        });
        return;
      }

      // Check session timeout (24 hours of inactivity)
      const user = await authService.getUserById(decoded.userId);
      if (!user) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not found'
          }
        });
        return;
      }

      // Check if user account is active
      if (user.status !== 'active') {
        res.status(403).json({
          success: false,
          error: {
            code: 'ACCOUNT_SUSPENDED',
            message: 'User account is suspended or banned'
          }
        });
        return;
      }

      // Check for 24-hour inactivity timeout
      if (user.last_login_at) {
        const hoursSinceLastLogin = (Date.now() - user.last_login_at.getTime()) / (1000 * 60 * 60);
        if (hoursSinceLastLogin > 24) {
          res.status(401).json({
            success: false,
            error: {
              code: 'SESSION_EXPIRED',
              message: 'Session expired due to inactivity'
            }
          });
          return;
        }
      }

      // Attach user info to request
      req.user = {
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role
      };

      next();
    } catch (error: any) {
      if (error.message === 'TOKEN_EXPIRED') {
        res.status(401).json({
          success: false,
          error: {
            code: 'TOKEN_EXPIRED',
            message: 'Token has expired'
          }
        });
        return;
      }

      if (error.message === 'TOKEN_INVALID') {
        res.status(401).json({
          success: false,
          error: {
            code: 'TOKEN_INVALID',
            message: 'Invalid token'
          }
        });
        return;
      }

      throw error;
    }
  } catch (error) {
    logger.error('Authentication error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Authentication failed'
      }
    });
  }
};

/**
 * Middleware to authorize based on user role
 */
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'User not authenticated'
        }
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: {
          code: 'INSUFFICIENT_PERMISSIONS',
          message: 'You do not have permission to access this resource'
        }
      });
      return;
    }

    next();
  };
};

/**
 * Role-specific authorization guards
 */
export const requirePublisher = authorize(UserRole.PUBLISHER);
export const requireAdvertiser = authorize(UserRole.ADVERTISER);
export const requireAdmin = authorize(UserRole.ADMIN);
export const requirePublisherOrAdmin = authorize(UserRole.PUBLISHER, UserRole.ADMIN);
export const requireAdvertiserOrAdmin = authorize(UserRole.ADVERTISER, UserRole.ADMIN);
