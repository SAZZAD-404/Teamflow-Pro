import { Router } from 'express';
import paymentController from '../controllers/payment.controller';
import { authenticate, requirePublisher } from '../middleware/auth.middleware';
import { validateRequest, validateQuery } from '../middleware/validation.middleware';
import { 
  paymentSettingsSchema, 
  payoutRequestSchema,
  paginationSchema 
} from '../utils/validationSchemas';

const router = Router();

// All routes require authentication and publisher role
router.use(authenticate);
router.use(requirePublisher);

/**
 * GET /api/v1/publisher/payments/settings
 * Get payment settings for the authenticated publisher
 */
router.get(
  '/settings',
  paymentController.getPaymentSettings.bind(paymentController)
);

/**
 * PUT /api/v1/publisher/payments/settings
 * Create or update payment settings
 */
router.put(
  '/settings',
  validateRequest(paymentSettingsSchema),
  paymentController.updatePaymentSettings.bind(paymentController)
);

/**
 * GET /api/v1/publisher/payments/history
 * Get payment history with pagination
 */
router.get(
  '/history',
  validateQuery(paginationSchema),
  paymentController.getPaymentHistory.bind(paymentController)
);

/**
 * POST /api/v1/publisher/payments/request
 * Request a payout
 */
router.post(
  '/request',
  validateRequest(payoutRequestSchema),
  paymentController.requestPayout.bind(paymentController)
);

export default router;
