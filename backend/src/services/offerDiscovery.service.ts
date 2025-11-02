import { Op, WhereOptions } from 'sequelize';
import Offer, { OfferStatus } from '../models/Offer';
import PublisherOffer, { PublisherOfferStatus } from '../models/PublisherOffer';
import OfferCreative from '../models/OfferCreative';
import User from '../models/User';

export interface OfferFilters {
  country?: string;
  category?: string;
  type?: string;
  payout_type?: string;
  device?: string;
  min_amount?: number;
  max_amount?: number;
}

export interface OfferSection {
  public: Offer[];
  myOffers: Offer[];
  private: Offer[];
  requested: Offer[];
  rejected: Offer[];
}

class OfferDiscoveryService {
  /**
   * Get offers organized by sections for a publisher
   */
  async getOffersBySections(publisherId: string, filters: OfferFilters = {}): Promise<OfferSection> {
    // Get all publisher offer relationships
    const publisherOffers = await PublisherOffer.findAll({
      where: { publisher_id: publisherId }
    });

    const publisherOfferMap = new Map<string, PublisherOfferStatus>();
    publisherOffers.forEach(po => {
      publisherOfferMap.set(po.offer_id, po.status);
    });

    // Build filter conditions
    const whereConditions = this.buildFilterConditions(filters);

    // Get all active offers
    const allOffers = await Offer.findAll({
      where: {
        status: OfferStatus.ACTIVE,
        ...whereConditions
      },
      include: [
        {
          model: OfferCreative,
          as: 'creatives',
          required: false
        },
        {
          model: User,
          as: 'advertiser',
          attributes: ['id', 'company_name']
        }
      ],
      order: [['created_at', 'DESC']]
    });

    // Organize offers into sections
    const sections: OfferSection = {
      public: [],
      myOffers: [],
      private: [],
      requested: [],
      rejected: []
    };

    allOffers.forEach(offer => {
      const publisherStatus = publisherOfferMap.get(offer.id);

      if (publisherStatus === PublisherOfferStatus.APPROVED) {
        sections.myOffers.push(offer);
      } else if (publisherStatus === PublisherOfferStatus.REQUESTED) {
        sections.requested.push(offer);
      } else if (publisherStatus === PublisherOfferStatus.REJECTED) {
        sections.rejected.push(offer);
      } else {
        // Offer not yet requested - determine if public or private
        // For now, we'll consider all offers as public unless they have specific restrictions
        // In a real implementation, you might have an 'is_private' field on the Offer model
        sections.public.push(offer);
      }
    });

    return sections;
  }

  /**
   * Get filtered offers with pagination
   */
  async getFilteredOffers(
    publisherId: string,
    filters: OfferFilters = {},
    page: number = 1,
    limit: number = 20
  ) {
    const whereConditions = this.buildFilterConditions(filters);
    const offset = (page - 1) * limit;

    const { count, rows } = await Offer.findAndCountAll({
      where: {
        status: OfferStatus.ACTIVE,
        ...whereConditions
      },
      include: [
        {
          model: OfferCreative,
          as: 'creatives',
          required: false
        },
        {
          model: User,
          as: 'advertiser',
          attributes: ['id', 'company_name']
        },
        {
          model: PublisherOffer,
          as: 'offerPublishers',
          where: { publisher_id: publisherId },
          required: false
        }
      ],
      limit,
      offset,
      order: [['created_at', 'DESC']],
      distinct: true
    });

    return {
      offers: rows,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      }
    };
  }

  /**
   * Get offer details by ID
   */
  async getOfferDetails(offerId: string, publisherId: string) {
    const offer = await Offer.findByPk(offerId, {
      include: [
        {
          model: OfferCreative,
          as: 'creatives'
        },
        {
          model: User,
          as: 'advertiser',
          attributes: ['id', 'company_name', 'email']
        },
        {
          model: PublisherOffer,
          as: 'offerPublishers',
          where: { publisher_id: publisherId },
          required: false
        }
      ]
    });

    if (!offer) {
      throw new Error('Offer not found');
    }

    // Get publisher relationship status
    const publisherOffer = await PublisherOffer.findOne({
      where: {
        offer_id: offerId,
        publisher_id: publisherId
      }
    });

    return {
      ...offer.toJSON(),
      publisherStatus: publisherOffer?.status || null,
      trackingLink: publisherOffer?.tracking_link || null
    };
  }

  /**
   * Get approved offers for a publisher (My Offers)
   */
  async getMyOffers(publisherId: string, page: number = 1, limit: number = 20) {
    const offset = (page - 1) * limit;

    const { count, rows } = await PublisherOffer.findAndCountAll({
      where: {
        publisher_id: publisherId,
        status: PublisherOfferStatus.APPROVED
      },
      include: [
        {
          model: Offer,
          as: 'offer',
          where: { status: OfferStatus.ACTIVE },
          include: [
            {
              model: OfferCreative,
              as: 'creatives',
              required: false
            },
            {
              model: User,
              as: 'advertiser',
              attributes: ['id', 'company_name']
            }
          ]
        }
      ],
      limit,
      offset,
      order: [['updated_at', 'DESC']],
      distinct: true
    });

    const offers = rows.map(po => ({
      ...po.offer.toJSON(),
      trackingLink: po.tracking_link,
      approvedAt: po.updated_at
    }));

    return {
      offers,
      pagination: {
        total: count,
        page,
        limit,
        totalPages: Math.ceil(count / limit)
      }
    };
  }

  /**
   * Build filter conditions for Sequelize query
   */
  private buildFilterConditions(filters: OfferFilters): WhereOptions {
    const conditions: WhereOptions = {};

    if (filters.country) {
      conditions.allowed_countries = {
        [Op.contains]: [filters.country]
      };
    }

    if (filters.type) {
      conditions.offer_type = filters.type;
    }

    if (filters.payout_type) {
      conditions.payout_type = filters.payout_type;
    }

    if (filters.min_amount !== undefined || filters.max_amount !== undefined) {
      conditions.payout_amount = {};
      if (filters.min_amount !== undefined) {
        conditions.payout_amount[Op.gte] = filters.min_amount;
      }
      if (filters.max_amount !== undefined) {
        conditions.payout_amount[Op.lte] = filters.max_amount;
      }
    }

    // Note: Category and Device filtering would require additional fields in the Offer model
    // For now, we'll skip these filters or you can add them to the model

    return conditions;
  }
}

export default new OfferDiscoveryService();
