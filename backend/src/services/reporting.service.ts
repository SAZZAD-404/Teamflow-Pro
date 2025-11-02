import { Op, QueryTypes } from 'sequelize';
import { sequelize } from '../config/database';
import Click from '../models/Click';
import Conversion from '../models/Conversion';
import Offer from '../models/Offer';

export interface ReportFilters {
  startDate: Date;
  endDate: Date;
  offerId?: string;
  country?: string;
  status?: string;
  subId1?: string;
  subId2?: string;
  subId3?: string;
  subId4?: string;
  subId5?: string;
  page?: number;
  limit?: number;
}

export interface ClickReportRow {
  id: string;
  offer_name: string;
  sub_id_1?: string;
  sub_id_2?: string;
  sub_id_3?: string;
  sub_id_4?: string;
  sub_id_5?: string;
  created_at: Date;
  device_type?: string;
  country?: string;
  state?: string;
  referrer?: string;
  ip_address?: string;
}

export interface ConversionReportRow {
  id: string;
  offer_name: string;
  transaction_id?: string;
  sub_id_1?: string;
  sub_id_2?: string;
  sub_id_3?: string;
  sub_id_4?: string;
  sub_id_5?: string;
  created_at: Date;
  device_type?: string;
  country?: string;
  state?: string;
  status: string;
  payout_amount: number;
  ip_address?: string;
}

export interface OfferReportRow {
  offer_id: string;
  offer_name: string;
  clicks: number;
  conversions: number;
  conversion_rate: number;
  total_payout: number;
  pending_payout: number;
  approved_payout: number;
}

export interface SubIdReportRow {
  sub_id_1?: string;
  sub_id_2?: string;
  sub_id_3?: string;
  sub_id_4?: string;
  sub_id_5?: string;
  clicks: number;
  conversions: number;
  conversion_rate: number;
  total_payout: number;
}

export interface CountryReportRow {
  country: string;
  clicks: number;
  conversions: number;
  conversion_rate: number;
  total_payout: number;
}

export interface ReportResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

class ReportingService {
  /**
   * Generate click report with filtering and pagination
   */
  async getClickReport(
    publisherId: string,
    filters: ReportFilters
  ): Promise<ReportResult<ClickReportRow>> {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    // Build WHERE conditions
    const whereConditions: any = {
      publisher_id: publisherId,
      created_at: {
        [Op.between]: [filters.startDate, filters.endDate]
      }
    };

    if (filters.offerId) {
      whereConditions.offer_id = filters.offerId;
    }

    if (filters.country) {
      whereConditions.country = filters.country;
    }

    if (filters.subId1) {
      whereConditions.sub_id_1 = filters.subId1;
    }

    if (filters.subId2) {
      whereConditions.sub_id_2 = filters.subId2;
    }

    if (filters.subId3) {
      whereConditions.sub_id_3 = filters.subId3;
    }

    if (filters.subId4) {
      whereConditions.sub_id_4 = filters.subId4;
    }

    if (filters.subId5) {
      whereConditions.sub_id_5 = filters.subId5;
    }

    // Get total count
    const total = await Click.count({ where: whereConditions });

    // Get paginated data with offer details
    const clicks = await Click.findAll({
      where: whereConditions,
      include: [
        {
          model: Offer,
          as: 'offer',
          attributes: ['name']
        }
      ],
      order: [['created_at', 'DESC']],
      limit,
      offset,
      raw: false
    });

    const data: ClickReportRow[] = clicks.map((click: any) => ({
      id: click.id,
      offer_name: click.offer?.name || 'Unknown',
      sub_id_1: click.sub_id_1,
      sub_id_2: click.sub_id_2,
      sub_id_3: click.sub_id_3,
      sub_id_4: click.sub_id_4,
      sub_id_5: click.sub_id_5,
      created_at: click.created_at,
      device_type: click.device_type,
      country: click.country,
      state: click.state,
      referrer: click.referrer,
      ip_address: click.ip_address
    }));

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Generate conversion report with filtering and pagination
   */
  async getConversionReport(
    publisherId: string,
    filters: ReportFilters
  ): Promise<ReportResult<ConversionReportRow>> {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    // Build WHERE conditions
    const whereConditions: any = {
      publisher_id: publisherId,
      created_at: {
        [Op.between]: [filters.startDate, filters.endDate]
      }
    };

    if (filters.offerId) {
      whereConditions.offer_id = filters.offerId;
    }

    if (filters.status) {
      whereConditions.status = filters.status;
    }

    // Get total count
    const total = await Conversion.count({ where: whereConditions });

    // Get paginated data with offer and click details
    const conversions = await Conversion.findAll({
      where: whereConditions,
      include: [
        {
          model: Offer,
          as: 'offer',
          attributes: ['name']
        },
        {
          model: Click,
          as: 'click',
          attributes: ['sub_id_1', 'sub_id_2', 'sub_id_3', 'sub_id_4', 'sub_id_5', 'device_type', 'country', 'state']
        }
      ],
      order: [['created_at', 'DESC']],
      limit,
      offset,
      raw: false
    });

    const data: ConversionReportRow[] = conversions.map((conversion: any) => ({
      id: conversion.id,
      offer_name: conversion.offer?.name || 'Unknown',
      transaction_id: conversion.transaction_id,
      sub_id_1: conversion.click?.sub_id_1,
      sub_id_2: conversion.click?.sub_id_2,
      sub_id_3: conversion.click?.sub_id_3,
      sub_id_4: conversion.click?.sub_id_4,
      sub_id_5: conversion.click?.sub_id_5,
      created_at: conversion.created_at,
      device_type: conversion.click?.device_type,
      country: conversion.click?.country,
      state: conversion.click?.state,
      status: conversion.status,
      payout_amount: parseFloat(conversion.payout_amount),
      ip_address: conversion.ip_address
    }));

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Generate offer performance report
   */
  async getOfferReport(
    publisherId: string,
    filters: ReportFilters
  ): Promise<ReportResult<OfferReportRow>> {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    // Use raw SQL for complex aggregation
    const query = `
      SELECT 
        o.id as offer_id,
        o.name as offer_name,
        COUNT(DISTINCT c.id) as clicks,
        COUNT(DISTINCT cv.id) as conversions,
        CASE 
          WHEN COUNT(DISTINCT c.id) > 0 
          THEN ROUND((COUNT(DISTINCT cv.id)::numeric / COUNT(DISTINCT c.id)::numeric) * 100, 2)
          ELSE 0 
        END as conversion_rate,
        COALESCE(SUM(cv.payout_amount), 0) as total_payout,
        COALESCE(SUM(CASE WHEN cv.status = 'pending' THEN cv.payout_amount ELSE 0 END), 0) as pending_payout,
        COALESCE(SUM(CASE WHEN cv.status = 'approved' THEN cv.payout_amount ELSE 0 END), 0) as approved_payout
      FROM offers o
      LEFT JOIN clicks c ON c.offer_id = o.id 
        AND c.publisher_id = :publisherId
        AND c.created_at BETWEEN :startDate AND :endDate
      LEFT JOIN conversions cv ON cv.offer_id = o.id 
        AND cv.publisher_id = :publisherId
        AND cv.created_at BETWEEN :startDate AND :endDate
      WHERE EXISTS (
        SELECT 1 FROM clicks 
        WHERE clicks.offer_id = o.id 
        AND clicks.publisher_id = :publisherId
        AND clicks.created_at BETWEEN :startDate AND :endDate
      )
      ${filters.offerId ? 'AND o.id = :offerId' : ''}
      GROUP BY o.id, o.name
      ORDER BY conversions DESC, clicks DESC
      LIMIT :limit OFFSET :offset
    `;

    const countQuery = `
      SELECT COUNT(DISTINCT o.id) as total
      FROM offers o
      WHERE EXISTS (
        SELECT 1 FROM clicks 
        WHERE clicks.offer_id = o.id 
        AND clicks.publisher_id = :publisherId
        AND clicks.created_at BETWEEN :startDate AND :endDate
      )
      ${filters.offerId ? 'AND o.id = :offerId' : ''}
    `;

    const replacements: any = {
      publisherId,
      startDate: filters.startDate,
      endDate: filters.endDate,
      limit,
      offset
    };

    if (filters.offerId) {
      replacements.offerId = filters.offerId;
    }

    const [data, countResult] = await Promise.all([
      sequelize.query(query, {
        replacements,
        type: QueryTypes.SELECT
      }) as Promise<OfferReportRow[]>,
      sequelize.query(countQuery, {
        replacements: {
          publisherId,
          startDate: filters.startDate,
          endDate: filters.endDate,
          ...(filters.offerId && { offerId: filters.offerId })
        },
        type: QueryTypes.SELECT
      }) as Promise<[{ total: string }]>
    ]);

    const total = parseInt(countResult[0]?.total || '0', 10);

    return {
      data: data.map(row => ({
        ...row,
        clicks: parseInt(row.clicks as any, 10),
        conversions: parseInt(row.conversions as any, 10),
        conversion_rate: parseFloat(row.conversion_rate as any),
        total_payout: parseFloat(row.total_payout as any),
        pending_payout: parseFloat(row.pending_payout as any),
        approved_payout: parseFloat(row.approved_payout as any)
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Generate Sub ID performance report
   */
  async getSubIdReport(
    publisherId: string,
    filters: ReportFilters
  ): Promise<ReportResult<SubIdReportRow>> {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    const query = `
      SELECT 
        c.sub_id_1,
        c.sub_id_2,
        c.sub_id_3,
        c.sub_id_4,
        c.sub_id_5,
        COUNT(DISTINCT c.id) as clicks,
        COUNT(DISTINCT cv.id) as conversions,
        CASE 
          WHEN COUNT(DISTINCT c.id) > 0 
          THEN ROUND((COUNT(DISTINCT cv.id)::numeric / COUNT(DISTINCT c.id)::numeric) * 100, 2)
          ELSE 0 
        END as conversion_rate,
        COALESCE(SUM(cv.payout_amount), 0) as total_payout
      FROM clicks c
      LEFT JOIN conversions cv ON cv.click_id = c.id
      WHERE c.publisher_id = :publisherId
        AND c.created_at BETWEEN :startDate AND :endDate
        ${filters.offerId ? 'AND c.offer_id = :offerId' : ''}
        ${filters.country ? 'AND c.country = :country' : ''}
      GROUP BY c.sub_id_1, c.sub_id_2, c.sub_id_3, c.sub_id_4, c.sub_id_5
      ORDER BY conversions DESC, clicks DESC
      LIMIT :limit OFFSET :offset
    `;

    const countQuery = `
      SELECT COUNT(*) as total FROM (
        SELECT c.sub_id_1, c.sub_id_2, c.sub_id_3, c.sub_id_4, c.sub_id_5
        FROM clicks c
        WHERE c.publisher_id = :publisherId
          AND c.created_at BETWEEN :startDate AND :endDate
          ${filters.offerId ? 'AND c.offer_id = :offerId' : ''}
          ${filters.country ? 'AND c.country = :country' : ''}
        GROUP BY c.sub_id_1, c.sub_id_2, c.sub_id_3, c.sub_id_4, c.sub_id_5
      ) as subquery
    `;

    const replacements: any = {
      publisherId,
      startDate: filters.startDate,
      endDate: filters.endDate,
      limit,
      offset
    };

    if (filters.offerId) {
      replacements.offerId = filters.offerId;
    }

    if (filters.country) {
      replacements.country = filters.country;
    }

    const [data, countResult] = await Promise.all([
      sequelize.query(query, {
        replacements,
        type: QueryTypes.SELECT
      }) as Promise<SubIdReportRow[]>,
      sequelize.query(countQuery, {
        replacements: {
          publisherId,
          startDate: filters.startDate,
          endDate: filters.endDate,
          ...(filters.offerId && { offerId: filters.offerId }),
          ...(filters.country && { country: filters.country })
        },
        type: QueryTypes.SELECT
      }) as Promise<[{ total: string }]>
    ]);

    const total = parseInt(countResult[0]?.total || '0', 10);

    return {
      data: data.map(row => ({
        ...row,
        clicks: parseInt(row.clicks as any, 10),
        conversions: parseInt(row.conversions as any, 10),
        conversion_rate: parseFloat(row.conversion_rate as any),
        total_payout: parseFloat(row.total_payout as any)
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Generate country performance report
   */
  async getCountryReport(
    publisherId: string,
    filters: ReportFilters
  ): Promise<ReportResult<CountryReportRow>> {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const offset = (page - 1) * limit;

    const query = `
      SELECT 
        COALESCE(c.country, 'Unknown') as country,
        COUNT(DISTINCT c.id) as clicks,
        COUNT(DISTINCT cv.id) as conversions,
        CASE 
          WHEN COUNT(DISTINCT c.id) > 0 
          THEN ROUND((COUNT(DISTINCT cv.id)::numeric / COUNT(DISTINCT c.id)::numeric) * 100, 2)
          ELSE 0 
        END as conversion_rate,
        COALESCE(SUM(cv.payout_amount), 0) as total_payout
      FROM clicks c
      LEFT JOIN conversions cv ON cv.click_id = c.id
      WHERE c.publisher_id = :publisherId
        AND c.created_at BETWEEN :startDate AND :endDate
        ${filters.offerId ? 'AND c.offer_id = :offerId' : ''}
      GROUP BY c.country
      ORDER BY conversions DESC, clicks DESC
      LIMIT :limit OFFSET :offset
    `;

    const countQuery = `
      SELECT COUNT(DISTINCT c.country) as total
      FROM clicks c
      WHERE c.publisher_id = :publisherId
        AND c.created_at BETWEEN :startDate AND :endDate
        ${filters.offerId ? 'AND c.offer_id = :offerId' : ''}
    `;

    const replacements: any = {
      publisherId,
      startDate: filters.startDate,
      endDate: filters.endDate,
      limit,
      offset
    };

    if (filters.offerId) {
      replacements.offerId = filters.offerId;
    }

    const [data, countResult] = await Promise.all([
      sequelize.query(query, {
        replacements,
        type: QueryTypes.SELECT
      }) as Promise<CountryReportRow[]>,
      sequelize.query(countQuery, {
        replacements: {
          publisherId,
          startDate: filters.startDate,
          endDate: filters.endDate,
          ...(filters.offerId && { offerId: filters.offerId })
        },
        type: QueryTypes.SELECT
      }) as Promise<[{ total: string }]>
    ]);

    const total = parseInt(countResult[0]?.total || '0', 10);

    return {
      data: data.map(row => ({
        ...row,
        clicks: parseInt(row.clicks as any, 10),
        conversions: parseInt(row.conversions as any, 10),
        conversion_rate: parseFloat(row.conversion_rate as any),
        total_payout: parseFloat(row.total_payout as any)
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
}

export default new ReportingService();
