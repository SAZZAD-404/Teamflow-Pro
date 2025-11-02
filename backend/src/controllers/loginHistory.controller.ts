import { Request, Response } from 'express';
import { loginHistoryService } from '../services/loginHistory.service';
import { logger } from '../utils/logger';

export class LoginHistoryController {
  /**
   * Get login history for the authenticated user
   * GET /api/v1/auth/login-history
   */
  async getLoginHistory(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated'
          }
        });
        return;
      }

      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      const result = await loginHistoryService.getUserLoginHistory(userId, limit, offset);

      res.status(200).json({
        success: true,
        data: {
          loginHistory: result.rows,
          pagination: {
            total: result.count,
            limit,
            offset
          }
        }
      });
    } catch (error) {
      logger.error('Error fetching login history:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch login history'
        }
      });
    }
  }
}

export const loginHistoryController = new LoginHistoryController();
