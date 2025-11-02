import { Request, Response, NextFunction } from 'express';
import LoginHistory, { LoginStatus } from '../models/LoginHistory';
import { logger } from '../utils/logger';

/**
 * Middleware to log login attempts (both successful and failed)
 * Should be used after the login controller
 */
export const loginHistoryMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const loginAttempt = (req as any).loginAttempt;

    if (loginAttempt) {
      await LoginHistory.create({
        user_id: loginAttempt.userId,
        ip_address: loginAttempt.ip,
        user_agent: loginAttempt.userAgent,
        status: loginAttempt.status as LoginStatus
      });

      logger.info('Login attempt logged', {
        userId: loginAttempt.userId,
        status: loginAttempt.status,
        ip: loginAttempt.ip
      });
    }
  } catch (error) {
    // Don't fail the request if logging fails
    logger.error('Failed to log login attempt:', error);
  }

  next();
};
