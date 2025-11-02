import { Request, Response, NextFunction } from 'express';
import offerDiscoveryService from '../services/offerDiscovery.service';
import offerRequestService from '../services/offerRequest.service';

class PublisherOfferController {
  /**
   * GET /api/v1/publisher/offers
   * Get filtered offers with pagination
   */
  async getOffers(req: Request, res: Response, next: NextFunction) {
    try {
      const publisherId = req.user!.userId;
      const {
        country,
        category,
        type,
        payout_type,
        device,
        min_amount,
        max_amount,
        page = '1',
        limit = '20'
      } = req.query;

      const filters = {
        country: country as string,
        category: category as string,
        type: type as string,
        payout_type: payout_type as string,
        device: device as string,
        min_amount: min_amount ? parseFloat(min_amount as string) : undefined,
        max_amount: max_amount ? parseFloat(max_amount as string) : undefined
      };

      const result = await offerDiscoveryService.getFilteredOffers(
        publisherId,
        filters,
        parseInt(page as string),
        parseInt(limit as string)
      );

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/publisher/offers/sections
   * Get offers organized by sections (Public, My Offers, Private, Requested, Rejected)
   */
  async getOffersBySections(req: Request, res: Response, next: NextFunction) {
    try {
      const publisherId = req.user!.userId;
      const {
        country,
        category,
        type,
        payout_type,
        device,
        min_amount,
        max_amount
      } = req.query;

      const filters = {
        country: country as string,
        category: category as string,
        type: type as string,
        payout_type: payout_type as string,
        device: device as string,
        min_amount: min_amount ? parseFloat(min_amount as string) : undefined,
        max_amount: max_amount ? parseFloat(max_amount as string) : undefined
      };

      const sections = await offerDiscoveryService.getOffersBySections(publisherId, filters);

      res.json({
        success: true,
        data: sections
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/publisher/offers/:id
   * Get offer details by ID
   */
  async getOfferDetails(req: Request, res: Response, next: NextFunction) {
    try {
      const publisherId = req.user!.userId;
      const { id } = req.params;

      const offer = await offerDiscoveryService.getOfferDetails(id, publisherId);

      res.json({
        success: true,
        data: offer
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/publisher/offers/my-offers
   * Get approved offers for the publisher
   */
  async getMyOffers(req: Request, res: Response, next: NextFunction) {
    try {
      const publisherId = req.user!.userId;
      const { page = '1', limit = '20' } = req.query;

      const result = await offerDiscoveryService.getMyOffers(
        publisherId,
        parseInt(page as string),
        parseInt(limit as string)
      );

      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/publisher/offers/:id/request
   * Request access to a private offer
   */
  async requestOffer(req: Request, res: Response, next: NextFunction) {
    try {
      const publisherId = req.user!.userId;
      const { id } = req.params;

      const result = await offerRequestService.requestOffer(publisherId, id);

      res.status(201).json({
        success: true,
        message: result.message,
        data: {
          offerId: id,
          status: result.publisherOffer.status
        }
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/publisher/offers/:id/tracking-link
   * Get tracking link for an approved offer
   */
  async getTrackingLink(req: Request, res: Response, next: NextFunction) {
    try {
      const publisherId = req.user!.userId;
      const { id } = req.params;

      const trackingLink = await offerRequestService.getTrackingLink(publisherId, id);

      if (!trackingLink) {
        return res.status(404).json({
          success: false,
          error: {
            code: 'TRACKING_LINK_NOT_FOUND',
            message: 'Tracking link not found. You may not have access to this offer.'
          }
        });
      }

      res.json({
        success: true,
        data: {
          trackingLink
        }
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new PublisherOfferController();
