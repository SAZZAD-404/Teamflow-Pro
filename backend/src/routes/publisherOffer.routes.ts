import { Router } from 'express';
import publisherOfferController from '../controllers/publisherOffer.controller';
import { authenticate, requirePublisher } from '../middleware/auth.middleware';

const router = Router();

// All routes require authentication and publisher role
router.use(authenticate);
router.use(requirePublisher);

/**
 * GET /api/v1/publisher/offers
 * Get filtered offers with pagination
 */
router.get('/', publisherOfferController.getOffers);

/**
 * GET /api/v1/publisher/offers/sections
 * Get offers organized by sections
 */
router.get('/sections', publisherOfferController.getOffersBySections);

/**
 * GET /api/v1/publisher/offers/my-offers
 * Get approved offers for the publisher
 */
router.get('/my-offers', publisherOfferController.getMyOffers);

/**
 * GET /api/v1/publisher/offers/:id
 * Get offer details by ID
 */
router.get('/:id', publisherOfferController.getOfferDetails);

/**
 * POST /api/v1/publisher/offers/:id/request
 * Request access to a private offer
 */
router.post('/:id/request', publisherOfferController.requestOffer);

/**
 * GET /api/v1/publisher/offers/:id/tracking-link
 * Get tracking link for an approved offer
 */
router.get('/:id/tracking-link', publisherOfferController.getTrackingLink);

export default router;
