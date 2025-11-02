import { Op } from 'sequelize';
import { sequelize } from '../config/database';
import Conversion, { ConversionStatus } from '../models/Conversion';
import Click from '../models/Click';
import User from '../models/User';
import { logger } from '../utils/logger';

export interface PublisherMetrics {
  totalEarning: number;
  pendingBalance: number;
  currentBalance: number;
  cancelledEarning: number;
  conversionRate: number;
  quickStats: {
    clicks: number;
    conversions: number;
    reversals: number;
  };
}

export interface ChartDataPoint {
  date: string;
  value: number;
}

export interface PerformanceCharts {
  earningTrend: ChartDataPoint[];
  clicksVsConversions: {
    clicks: ChartDataPoint[];
    conversions: ChartDataPoint[];
  };
  topOffers: Array<{
    offerId: string;
    offerName: string;
    conversions: number;
    earnings: number;
  }>;
}

class PublisherMetricsService {
  /**
   * Calculate publisher metrics including earnings and balances
   */
  async getPublisherMetrics(publisherId: string): Promise<PublisherMetrics> {
    try {
      // Get user to fetch current and pending balances
      const user = await User.findByPk(publisherId);
      if (!user) {
        throw new Error('Publisher not found');
      }

      // Calculate total earning (all approved conversions)
      const totalEarningResult = await Conversion.sum('payout_amount', {
        where: {
          publisher_id: publisherId,
          status: ConversionStatus.APPROVED
        }
      });
      const totalEarning = totalEarningResult || 0;

      // Calculate cancelled earning (cancelled + reversed conversions)
      const cancelledEarningResult = await Conversion.sum('payout_amount', {
        where: {
          publisher_id: publisherId,
          status: {
            [Op.in]: [ConversionStatus.CANCELLED, ConversionStatus.REVERSED]
          }
        }
      });
      const cancelledEarning = cancelledEarningResult || 0;

      // Get quick stats
      const quickStats = await this.getQuickStats(publisherId);

      // Calculate conversion rate
      const conversionRate = quickStats.clicks > 0 
        ? (quickStats.conversions / quickStats.clicks) * 100 
        : 0;

      return {
        totalEarning: Number(totalEarning),
        pendingBalance: Number(user.pending_balance),
        currentBalance: Number(user.current_balance),
        cancelledEarning: Number(cancelledEarning),
        conversionRate: Number(conversionRate.toFixed(2)),
        quickStats
      };
    } catch (error) {
      logger.error('Error calculating publisher metrics:', error);
      throw error;
    }
  }

  /**
   * Get quick stats: clicks, conversions, and reversals
   */
  async getQuickStats(publisherId: string): Promise<{
    clicks: number;
    conversions: number;
    reversals: number;
  }> {
    try {
      // Count total clicks
      const clicks = await Click.count({
        where: {
          publisher_id: publisherId
        }
      });

      // Count total conversions (approved + pending)
      const conversions = await Conversion.count({
        where: {
          publisher_id: publisherId,
          status: {
            [Op.in]: [ConversionStatus.APPROVED, ConversionStatus.PENDING]
          }
        }
      });

      // Count reversals (cancelled + reversed)
      const reversals = await Conversion.count({
        where: {
          publisher_id: publisherId,
          status: {
            [Op.in]: [ConversionStatus.CANCELLED, ConversionStatus.REVERSED]
          }
        }
      });

      return {
        clicks,
        conversions,
        reversals
      };
    } catch (error) {
      logger.error('Error getting quick stats:', error);
      throw error;
    }
  }

  /**
   * Get performance charts data for specified time period
   */
  async getPerformanceCharts(
    publisherId: string,
    startDate: Date,
    endDate: Date
  ): Promise<PerformanceCharts> {
    try {
      // Get earning trend
      const earningTrend = await this.getEarningTrend(publisherId, startDate, endDate);

      // Get clicks vs conversions
      const clicksVsConversions = await this.getClicksVsConversions(publisherId, startDate, endDate);

      // Get top performing offers
      const topOffers = await this.getTopOffers(publisherId, startDate, endDate);

      return {
        earningTrend,
        clicksVsConversions,
        topOffers
      };
    } catch (error) {
      logger.error('Error getting performance charts:', error);
      throw error;
    }
  }

  /**
   * Get earning trend over time
   */
  private async getEarningTrend(
    publisherId: string,
    startDate: Date,
    endDate: Date
  ): Promise<ChartDataPoint[]> {
    try {
      const results = await sequelize.query(
        `
        SELECT 
          DATE(created_at) as date,
          SUM(payout_amount) as value
        FROM conversions
        WHERE publisher_id = :publisherId
          AND status = :status
          AND created_at >= :startDate
          AND created_at <= :endDate
        GROUP BY DATE(created_at)
        ORDER BY date ASC
        `,
        {
          replacements: {
            publisherId,
            status: ConversionStatus.APPROVED,
            startDate,
            endDate
          },
          type: 'SELECT'
        }
      ) as any[];

      return results.map((row: any) => ({
        date: row.date,
        value: Number(row.value)
      }));
    } catch (error) {
      logger.error('Error getting earning trend:', error);
      throw error;
    }
  }

  /**
   * Get clicks vs conversions comparison
   */
  private async getClicksVsConversions(
    publisherId: string,
    startDate: Date,
    endDate: Date
  ): Promise<{ clicks: ChartDataPoint[]; conversions: ChartDataPoint[] }> {
    try {
      // Get clicks by date
      const clicksResults = await sequelize.query(
        `
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as value
        FROM clicks
        WHERE publisher_id = :publisherId
          AND created_at >= :startDate
          AND created_at <= :endDate
        GROUP BY DATE(created_at)
        ORDER BY date ASC
        `,
        {
          replacements: {
            publisherId,
            startDate,
            endDate
          },
          type: 'SELECT'
        }
      ) as any[];

      // Get conversions by date
      const conversionsResults = await sequelize.query(
        `
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as value
        FROM conversions
        WHERE publisher_id = :publisherId
          AND status IN (:statuses)
          AND created_at >= :startDate
          AND created_at <= :endDate
        GROUP BY DATE(created_at)
        ORDER BY date ASC
        `,
        {
          replacements: {
            publisherId,
            statuses: [ConversionStatus.APPROVED, ConversionStatus.PENDING],
            startDate,
            endDate
          },
          type: 'SELECT'
        }
      ) as any[];

      return {
        clicks: clicksResults.map((row: any) => ({
          date: row.date,
          value: Number(row.value)
        })),
        conversions: conversionsResults.map((row: any) => ({
          date: row.date,
          value: Number(row.value)
        }))
      };
    } catch (error) {
      logger.error('Error getting clicks vs conversions:', error);
      throw error;
    }
  }

  /**
   * Get top performing offers
   */
  private async getTopOffers(
    publisherId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Array<{
    offerId: string;
    offerName: string;
    conversions: number;
    earnings: number;
  }>> {
    try {
      const results = await sequelize.query(
        `
        SELECT 
          c.offer_id as "offerId",
          o.name as "offerName",
          COUNT(c.id) as conversions,
          SUM(c.payout_amount) as earnings
        FROM conversions c
        INNER JOIN offers o ON c.offer_id = o.id
        WHERE c.publisher_id = :publisherId
          AND c.status = :status
          AND c.created_at >= :startDate
          AND c.created_at <= :endDate
        GROUP BY c.offer_id, o.name
        ORDER BY earnings DESC
        LIMIT 10
        `,
        {
          replacements: {
            publisherId,
            status: ConversionStatus.APPROVED,
            startDate,
            endDate
          },
          type: 'SELECT'
        }
      ) as any[];

      return results.map((row: any) => ({
        offerId: row.offerId,
        offerName: row.offerName,
        conversions: Number(row.conversions),
        earnings: Number(row.earnings)
      }));
    } catch (error) {
      logger.error('Error getting top offers:', error);
      throw error;
    }
  }
}

export const publisherMetricsService = new PublisherMetricsService();

