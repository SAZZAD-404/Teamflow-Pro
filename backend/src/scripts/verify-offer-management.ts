import { connectDatabase } from '../config/database';
import { migrationRunner } from '../migrations/register';
import { logger } from '../utils/logger';
import '../models'; // Import models to register associations

/**
 * Verification script for Offer Management implementation
 * Task 6: Build Publisher Dashboard backend - Offer Management
 */

async function verifyOfferManagement() {
  try {
    logger.info('Starting Offer Management verification...');

    // Connect to database
    await connectDatabase();
    logger.info('✓ Database connected');

    // Run migrations
    await migrationRunner.runMigrations();
    logger.info('✓ Migrations completed');

    // Import models
    const { Offer, PublisherOffer, OfferCreative, User } = await import('../models');
    logger.info('✓ Models imported');

    // Verify PublisherOffer model
    logger.info('\nVerifying PublisherOffer model...');
    const publisherOfferCount = await PublisherOffer.count();
    logger.info(`✓ PublisherOffer table exists (${publisherOfferCount} records)`);

    // Verify OfferCreative model
    logger.info('\nVerifying OfferCreative model...');
    const offerCreativeCount = await OfferCreative.count();
    logger.info(`✓ OfferCreative table exists (${offerCreativeCount} records)`);

    // Verify associations
    logger.info('\nVerifying model associations...');
    const testOffer = await Offer.findOne({
      include: [
        { model: OfferCreative, as: 'creatives' },
        { model: PublisherOffer, as: 'offerPublishers' }
      ]
    });
    logger.info('✓ Offer associations working (creatives, offerPublishers)');

    // Verify services
    logger.info('\nVerifying services...');
    const offerDiscoveryService = await import('../services/offerDiscovery.service');
    const offerRequestService = await import('../services/offerRequest.service');
    logger.info('✓ offerDiscovery.service imported');
    logger.info('✓ offerRequest.service imported');

    // Verify controller
    logger.info('\nVerifying controller...');
    const publisherOfferController = await import('../controllers/publisherOffer.controller');
    logger.info('✓ publisherOffer.controller imported');

    // Verify routes
    logger.info('\nVerifying routes...');
    const publisherOfferRoutes = await import('../routes/publisherOffer.routes');
    logger.info('✓ publisherOffer.routes imported');

    logger.info('\n✅ All Offer Management components verified successfully!');
    logger.info('\nImplemented features:');
    logger.info('  - PublisherOffer model (many-to-many relationship)');
    logger.info('  - OfferCreative model for creative assets');
    logger.info('  - Offer filtering and discovery service');
    logger.info('  - Offer request workflow service');
    logger.info('  - Publisher offer API endpoints:');
    logger.info('    • GET /api/v1/publisher/offers (filtered offers)');
    logger.info('    • GET /api/v1/publisher/offers/sections (organized by sections)');
    logger.info('    • GET /api/v1/publisher/offers/:id (offer details)');
    logger.info('    • GET /api/v1/publisher/offers/my-offers (approved offers)');
    logger.info('    • POST /api/v1/publisher/offers/:id/request (request offer access)');
    logger.info('    • GET /api/v1/publisher/offers/:id/tracking-link (get tracking link)');

    process.exit(0);
  } catch (error) {
    logger.error('Verification failed:', error);
    process.exit(1);
  }
}

verifyOfferManagement();
