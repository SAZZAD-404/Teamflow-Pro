import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { requirePublisher } from '../middleware/auth.middleware';
import * as publisherDashboardController from '../controllers/publisherDashboard.controller';

const router = Router();

// All routes require authentication and publisher role
router.use(authenticate);
router.use(requirePublisher);

/**
 * @route   GET /api/v1/publisher/dashboard/metrics
 * @desc    Get publisher dashboard metrics (earnings, balances, conversion rate, quick stats)
 * @access  Private (Publisher only)
 */
router.get('/metrics', publisherDashboardController.getMetrics);

/**
 * @route   GET /api/v1/publisher/dashboard/charts
 * @desc    Get publisher dashboard charts (earning trends, clicks vs conversions, top offers)
 * @query   period: 7, 15, 30, or 'custom'
 * @query   startDate: ISO date string (required if period is 'custom')
 * @query   endDate: ISO date string (required if period is 'custom')
 * @access  Private (Publisher only)
 */
router.get('/charts', publisherDashboardController.getCharts);

/**
 * @route   GET /api/v1/publisher/dashboard/activity
 * @desc    Get publisher activity feed (recent conversions, new offers, updates)
 * @query   limit: Number of activities to return (default: 20, max: 100)
 * @access  Private (Publisher only)
 */
router.get('/activity', publisherDashboardController.getActivity);

export default router;

