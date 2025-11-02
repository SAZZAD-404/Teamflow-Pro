import crypto from 'crypto';
import PublisherOffer, { PublisherOfferStatus } from '../models/PublisherOffer';
import Offer, { OfferStatus } from '../models/Offer';
import User from '../models/User';

class OfferRequestService {
  /**
   * Request access to a private offer
   */
  async requestOffer(publisherId: string, offerId: string) {
    // Check if offer exists and is active
    const offer = await Offer.findByPk(offerId, {
      include: [
        {
          model: User,
          as: 'advertiser',
          attributes: ['id', 'email', 'company_name']
        }
      ]
    });

    if (!offer) {
      throw new Error('Offer not found');
    }

    if (offer.status !== OfferStatus.ACTIVE) {
      throw new Error('Offer is not active');
    }

    // Check if publisher already has a relationship with this offer
    const existingRequest = await PublisherOffer.findOne({
      where: {
        publisher_id: publisherId,
        offer_id: offerId
      }
    });

    if (existingRequest) {
      if (existingRequest.status === PublisherOfferStatus.APPROVED) {
        throw new Error('You already have access to this offer');
      } else if (existingRequest.status === PublisherOfferStatus.REQUESTED) {
        throw new Error('You have already requested access to this offer');
      } else if (existingRequest.status === PublisherOfferStatus.REJECTED) {
        throw new Error('Your request for this offer was rejected');
      }
    }

    // Create new offer request
    const publisherOffer = await PublisherOffer.create({
      publisher_id: publisherId,
      offer_id: offerId,
      status: PublisherOfferStatus.REQUESTED
    });

    // TODO: Send notification to advertiser
    // This would be implemented in a notification service
    // await notificationService.notifyAdvertiserOfOfferRequest(offer.advertiser_id, publisherId, offerId);

    return {
      success: true,
      message: 'Offer request submitted successfully',
      publisherOffer
    };
  }

  /**
   * Approve a publisher's request for an offer (called by advertiser)
   */
  async approveOfferRequest(advertiserId: string, offerId: string, publisherId: string) {
    // Verify the advertiser owns this offer
    const offer = await Offer.findOne({
      where: {
        id: offerId,
        advertiser_id: advertiserId
      }
    });

    if (!offer) {
      throw new Error('Offer not found or you do not have permission to approve this request');
    }

    // Find the publisher offer request
    const publisherOffer = await PublisherOffer.findOne({
      where: {
        publisher_id: publisherId,
        offer_id: offerId,
        status: PublisherOfferStatus.REQUESTED
      }
    });

    if (!publisherOffer) {
      throw new Error('No pending request found for this publisher and offer');
    }

    // Generate unique tracking link
    const trackingLink = this.generateTrackingLink(offerId, publisherId);

    // Update status to approved and set tracking link
    publisherOffer.status = PublisherOfferStatus.APPROVED;
    publisherOffer.tracking_link = trackingLink;
    await publisherOffer.save();

    // TODO: Send notification to publisher
    // await notificationService.notifyPublisherOfApproval(publisherId, offerId);

    return {
      success: true,
      message: 'Publisher approved for offer',
      trackingLink
    };
  }

  /**
   * Reject a publisher's request for an offer (called by advertiser)
   */
  async rejectOfferRequest(advertiserId: string, offerId: string, publisherId: string) {
    // Verify the advertiser owns this offer
    const offer = await Offer.findOne({
      where: {
        id: offerId,
        advertiser_id: advertiserId
      }
    });

    if (!offer) {
      throw new Error('Offer not found or you do not have permission to reject this request');
    }

    // Find the publisher offer request
    const publisherOffer = await PublisherOffer.findOne({
      where: {
        publisher_id: publisherId,
        offer_id: offerId,
        status: PublisherOfferStatus.REQUESTED
      }
    });

    if (!publisherOffer) {
      throw new Error('No pending request found for this publisher and offer');
    }

    // Update status to rejected
    publisherOffer.status = PublisherOfferStatus.REJECTED;
    await publisherOffer.save();

    // TODO: Send notification to publisher
    // await notificationService.notifyPublisherOfRejection(publisherId, offerId);

    return {
      success: true,
      message: 'Publisher request rejected'
    };
  }

  /**
   * Generate a unique tracking link for a publisher-offer combination
   */
  private generateTrackingLink(offerId: string, publisherId: string): string {
    // Generate a unique identifier
    const uniqueId = crypto.randomBytes(8).toString('hex');
    
    // In production, this would be your actual tracking domain
    const trackingDomain = process.env.TRACKING_DOMAIN || 'https://track.example.com';
    
    // Create tracking link with offer and publisher IDs
    const trackingLink = `${trackingDomain}/click?offer=${offerId}&pub=${publisherId}&uid=${uniqueId}`;
    
    return trackingLink;
  }

  /**
   * Get tracking link for an approved offer
   */
  async getTrackingLink(publisherId: string, offerId: string): Promise<string | null> {
    const publisherOffer = await PublisherOffer.findOne({
      where: {
        publisher_id: publisherId,
        offer_id: offerId,
        status: PublisherOfferStatus.APPROVED
      }
    });

    return publisherOffer?.tracking_link || null;
  }

  /**
   * Check if publisher has access to an offer
   */
  async hasOfferAccess(publisherId: string, offerId: string): Promise<boolean> {
    const publisherOffer = await PublisherOffer.findOne({
      where: {
        publisher_id: publisherId,
        offer_id: offerId,
        status: PublisherOfferStatus.APPROVED
      }
    });

    return !!publisherOffer;
  }
}

export default new OfferRequestService();
