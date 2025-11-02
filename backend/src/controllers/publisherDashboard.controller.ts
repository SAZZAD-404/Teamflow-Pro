import { Request, Response } from 'express';
import { publisherMetricsService } from '../services/publisherMetrics.service';
import { activityFeedService } from '../services/activityFeed.service';
import { logger } from '../utils/logger';

/**
 * Get publisher dashboard metrics
 * GET /api/v1/publisher/dashboard/metrics
 */
export const getMetrics = async (req: Request, res: Response): Promise<void> => {
  try {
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

    const publisherId = req.user.userId;

    const metrics = await publisherMetricsService.getPublisherMetrics(publisherId);

    res.status(200).json({
      success: true,
      data: metrics
    });
  } catch (error) {
    logger.error('Error getting publisher metrics:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to retrieve metrics'
      }
    });
  }
};

/**
 * Get publisher dashboard charts
 * GET /api/v1/publisher/dashboard/charts
 * Query params: period (7, 15, 30, custom), startDate, endDate
 */
export const getCharts = async (req: Request, res: Response): Promise<void> => {
  try {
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

    const publisherId = req.user.userId;
    const { period, startDate, endDate } = req.query;

    let start: Date;
    let end: Date = new Date();

    // Calculate date range based on period
    if (period === 'custom' && startDate && endDate) {
      start = new Date(startDate as string);
      end = new Date(endDate as string);
    } else {
      const days = parseInt(period as string) || 7;
      start = new Date();
      start.setDate(start.getDate() - days);
    }

    // Validate date range
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid date range'
        }
      });
      return;
    }

    if (start > end) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Start date must be before end date'
        }
      });
      return;
    }

    const charts = await publisherMetricsService.getPerformanceCharts(
      publisherId,
      start,
      end
    );

    res.status(200).json({
      success: true,
      data: {
        ...charts,
        dateRange: {
          start: start.toISOString(),
          end: end.toISOString()
        }
      }
    });
  } catch (error) {
    logger.error('Error getting publisher charts:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to retrieve charts'
      }
    });
  }
};


/**
 * Get publisher activity feed
 * GET /api/v1/publisher/dashboard/activity
 * Query params: limit (default: 20)
 */
export const getActivity = async (req: Request, res: Response): Promise<void> => {
  try {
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

    const publisherId = req.user.userId;
    const limit = parseInt(req.query.limit as string) || 20;

    // Validate limit
    if (limit < 1 || limit > 100) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Limit must be between 1 and 100'
        }
      });
      return;
    }

    const activities = await activityFeedService.getPublisherActivityFeed(
      publisherId,
      limit
    );

    res.status(200).json({
      success: true,
      data: {
        activities,
        count: activities.length
      }
    });
  } catch (error) {
    logger.error('Error getting activity feed:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to retrieve activity feed'
      }
    });
  }
};

