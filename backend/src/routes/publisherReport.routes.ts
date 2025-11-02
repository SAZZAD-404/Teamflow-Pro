import { Router } from 'express';
import { authenticate, requirePublisher } from '../middleware/auth.middleware';
import { validateQuery, validateRequest } from '../middleware/validation.middleware';
import { reportQuerySchema, exportReportSchema } from '../utils/validationSchemas';
import * as publisherReportController from '../controllers/publisherReport.controller';

const router = Router();

// All routes require authentication and publisher role
router.use(authenticate);
router.use(requirePublisher);

/**
 * @route   GET /api/v1/publisher/reports/clicks
 * @desc    Get click report with filtering and pagination
 * @query   startDate: ISO date string (required)
 * @query   endDate: ISO date string (required)
 * @query   offerId: UUID (optional)
 * @query   country: 2-letter country code (optional)
 * @query   subId1-5: Sub ID filters (optional)
 * @query   page: Page number (default: 1)
 * @query   limit: Items per page (default: 20, max: 100)
 * @access  Private (Publisher only)
 */
router.get(
  '/clicks',
  validateQuery(reportQuerySchema),
  publisherReportController.getClickReport
);

/**
 * @route   GET /api/v1/publisher/reports/conversions
 * @desc    Get conversion report with filtering and pagination
 * @query   startDate: ISO date string (required)
 * @query   endDate: ISO date string (required)
 * @query   offerId: UUID (optional)
 * @query   status: Conversion status (optional)
 * @query   page: Page number (default: 1)
 * @query   limit: Items per page (default: 20, max: 100)
 * @access  Private (Publisher only)
 */
router.get(
  '/conversions',
  validateQuery(reportQuerySchema),
  publisherReportController.getConversionReport
);

/**
 * @route   GET /api/v1/publisher/reports/offers
 * @desc    Get offer performance report
 * @query   startDate: ISO date string (required)
 * @query   endDate: ISO date string (required)
 * @query   offerId: UUID (optional)
 * @query   page: Page number (default: 1)
 * @query   limit: Items per page (default: 20, max: 100)
 * @access  Private (Publisher only)
 */
router.get(
  '/offers',
  validateQuery(reportQuerySchema),
  publisherReportController.getOfferReport
);

/**
 * @route   GET /api/v1/publisher/reports/subids
 * @desc    Get Sub ID performance report
 * @query   startDate: ISO date string (required)
 * @query   endDate: ISO date string (required)
 * @query   offerId: UUID (optional)
 * @query   country: 2-letter country code (optional)
 * @query   page: Page number (default: 1)
 * @query   limit: Items per page (default: 20, max: 100)
 * @access  Private (Publisher only)
 */
router.get(
  '/subids',
  validateQuery(reportQuerySchema),
  publisherReportController.getSubIdReport
);

/**
 * @route   GET /api/v1/publisher/reports/countries
 * @desc    Get country performance report
 * @query   startDate: ISO date string (required)
 * @query   endDate: ISO date string (required)
 * @query   offerId: UUID (optional)
 * @query   page: Page number (default: 1)
 * @query   limit: Items per page (default: 20, max: 100)
 * @access  Private (Publisher only)
 */
router.get(
  '/countries',
  validateQuery(reportQuerySchema),
  publisherReportController.getCountryReport
);

/**
 * @route   POST /api/v1/publisher/reports/export
 * @desc    Export report in specified format (CSV, Excel, PDF)
 * @body    format: 'csv' | 'excel' | 'pdf' (required)
 * @body    reportType: 'clicks' | 'conversions' | 'offers' | 'subids' | 'countries' (required)
 * @body    startDate: ISO date string (required)
 * @body    endDate: ISO date string (required)
 * @body    filters: Additional filters object (optional)
 * @access  Private (Publisher only)
 */
router.post(
  '/export',
  validateRequest(exportReportSchema),
  publisherReportController.exportReport
);

export default router;
