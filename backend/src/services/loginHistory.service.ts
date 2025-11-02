import LoginHistory from '../models/LoginHistory';
import { logger } from '../utils/logger';

export class LoginHistoryService {
  /**
   * Get login history for a specific user
   */
  async getUserLoginHistory(
    userId: string,
    limit: number = 50,
    offset: number = 0
  ): Promise<{ rows: LoginHistory[]; count: number }> {
    try {
      const result = await LoginHistory.findAndCountAll({
        where: { user_id: userId },
        order: [['created_at', 'DESC']],
        limit,
        offset
      });

      return result;
    } catch (error) {
      logger.error('Error fetching login history:', error);
      throw error;
    }
  }

  /**
   * Get recent failed login attempts for a user
   */
  async getRecentFailedAttempts(
    userId: string,
    minutesAgo: number = 15
  ): Promise<number> {
    try {
      const since = new Date(Date.now() - minutesAgo * 60 * 1000);

      const count = await LoginHistory.count({
        where: {
          user_id: userId,
          status: 'failed',
          created_at: {
            $gte: since
          }
        }
      });

      return count;
    } catch (error) {
      logger.error('Error counting failed login attempts:', error);
      throw error;
    }
  }
}

export const loginHistoryService = new LoginHistoryService();
