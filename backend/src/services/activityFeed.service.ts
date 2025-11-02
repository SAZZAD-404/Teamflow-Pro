import { Op } from 'sequelize';
import Conversion, { ConversionStatus } from '../models/Conversion';
import Offer, { OfferStatus } from '../models/Offer';
import { logger } from '../utils/logger';

export enum ActivityType {
  NEW_CONVERSION = 'new_conversion',
  CONVERSION_APPROVED = 'conversion_approved',
  CONVERSION_REVERSED = 'conversion_reversed',
  NEW_OFFER_AVAILABLE = 'new_offer_available',
  OFFER_UPDATED = 'offer_updated',
  PAYOUT_PROCESSED = 'payout_processed'
}

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: Date;
  metadata?: {
    offerId?: string;
    offerName?: string;
    conversionId?: string;
    amount?: number;
    [key: string]: any;
  };
}

class ActivityFeedService {
  /**
   * Get recent activity feed for a publisher
   * @param publisherId - Publisher user ID
   * @param limit - Maximum number of activities to return (default: 20)
   */
  async getPublisherActivityFeed(
    publisherId: string,
    limit: number = 20
  ): Promise<ActivityItem[]> {
    try {
      const activities: ActivityItem[] = [];

      // Get recent conversions (last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const recentConversions = await Conversion.findAll({
        where: {
          publisher_id: publisherId,
          created_at: {
            [Op.gte]: sevenDaysAgo
          }
        },
        include: [
          {
            model: Offer,
            as: 'offer',
            attributes: ['id', 'name']
          }
        ],
        order: [['created_at', 'DESC']],
        limit: 10
      });

      // Add conversion activities
      for (const conversion of recentConversions) {
        const offer = (conversion as any).offer;
        const offerName = offer?.name || 'Unknown Offer';

        if (conversion.status === ConversionStatus.APPROVED) {
          activities.push({
            id: `conversion-approved-${conversion.id}`,
            type: ActivityType.CONVERSION_APPROVED,
            title: 'Conversion Approved',
            description: `Your conversion for "${offerName}" has been approved. You earned $${conversion.payout_amount}.`,
            timestamp: conversion.updated_at,
            metadata: {
              conversionId: conversion.id,
              offerId: conversion.offer_id,
              offerName,
              amount: Number(conversion.payout_amount)
            }
          });
        } else if (conversion.status === ConversionStatus.REVERSED) {
          activities.push({
            id: `conversion-reversed-${conversion.id}`,
            type: ActivityType.CONVERSION_REVERSED,
            title: 'Conversion Reversed',
            description: `A conversion for "${offerName}" was reversed. Amount: $${conversion.payout_amount}.`,
            timestamp: conversion.updated_at,
            metadata: {
              conversionId: conversion.id,
              offerId: conversion.offer_id,
              offerName,
              amount: Number(conversion.payout_amount)
            }
          });
        } else if (conversion.status === ConversionStatus.PENDING) {
          activities.push({
            id: `conversion-new-${conversion.id}`,
            type: ActivityType.NEW_CONVERSION,
            title: 'New Conversion',
            description: `New conversion recorded for "${offerName}". Pending approval.`,
            timestamp: conversion.created_at,
            metadata: {
              conversionId: conversion.id,
              offerId: conversion.offer_id,
              offerName,
              amount: Number(conversion.payout_amount)
            }
          });
        }
      }

      // Get recently activated offers (last 7 days)
      const recentOffers = await Offer.findAll({
        where: {
          status: OfferStatus.ACTIVE,
          created_at: {
            [Op.gte]: sevenDaysAgo
          }
        },
        order: [['created_at', 'DESC']],
        limit: 5
      });

      // Add new offer activities
      for (const offer of recentOffers) {
        activities.push({
          id: `offer-new-${offer.id}`,
          type: ActivityType.NEW_OFFER_AVAILABLE,
          title: 'New Offer Available',
          description: `"${offer.name}" is now available. Payout: $${offer.payout_amount} per ${offer.payout_type.toUpperCase()}.`,
          timestamp: offer.created_at,
          metadata: {
            offerId: offer.id,
            offerName: offer.name,
            amount: Number(offer.payout_amount),
            payoutType: offer.payout_type
          }
        });
      }

      // Sort all activities by timestamp (most recent first)
      activities.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());

      // Return limited number of activities
      return activities.slice(0, limit);
    } catch (error) {
      logger.error('Error getting activity feed:', error);
      throw error;
    }
  }

  /**
   * Get activity count for a publisher (unread/new activities)
   * This is a placeholder for future implementation with a proper notification system
   */
  async getActivityCount(publisherId: string): Promise<number> {
    try {
      // For now, return count of recent conversions (last 24 hours)
      const oneDayAgo = new Date();
      oneDayAgo.setDate(oneDayAgo.getDate() - 1);

      const count = await Conversion.count({
        where: {
          publisher_id: publisherId,
          created_at: {
            [Op.gte]: oneDayAgo
          }
        }
      });

      return count;
    } catch (error) {
      logger.error('Error getting activity count:', error);
      throw error;
    }
  }
}

export const activityFeedService = new ActivityFeedService();

