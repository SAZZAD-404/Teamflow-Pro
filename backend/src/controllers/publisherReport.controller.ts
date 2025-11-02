import { Request, Response, NextFunction } from 'express';
import reportingService from '../services/reporting.service';
import reportExportService from '../services/reportExport.service';

/**
 * Get click report
 * @route GET /api/v1/publisher/reports/clicks
 */
export const getClickReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const publisherId = req.user!.id;
    const {
      startDate,
      endDate,
      offerId,
      country,
      subId1,
      subId2,
      subId3,
      subId4,
      subId5,
      page,
      limit
    } = req.query;

    // Validate required parameters
    if (!startDate || !endDate) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'startDate and endDate are required'
        }
      });
      return;
    }

    const filters = {
      startDate: new Date(startDate as string),
      endDate: new Date(endDate as string),
      offerId: offerId as string | undefined,
      country: country as string | undefined,
      subId1: subId1 as string | undefined,
      subId2: subId2 as string | undefined,
      subId3: subId3 as string | undefined,
      subId4: subId4 as string | undefined,
      subId5: subId5 as string | undefined,
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 20
    };

    const result = await reportingService.getClickReport(publisherId, filters);

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get conversion report
 * @route GET /api/v1/publisher/reports/conversions
 */
export const getConversionReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const publisherId = req.user!.id;
    const {
      startDate,
      endDate,
      offerId,
      status,
      page,
      limit
    } = req.query;

    // Validate required parameters
    if (!startDate || !endDate) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'startDate and endDate are required'
        }
      });
      return;
    }

    const filters = {
      startDate: new Date(startDate as string),
      endDate: new Date(endDate as string),
      offerId: offerId as string | undefined,
      status: status as string | undefined,
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 20
    };

    const result = await reportingService.getConversionReport(publisherId, filters);

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get offer performance report
 * @route GET /api/v1/publisher/reports/offers
 */
export const getOfferReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const publisherId = req.user!.id;
    const {
      startDate,
      endDate,
      offerId,
      page,
      limit
    } = req.query;

    // Validate required parameters
    if (!startDate || !endDate) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'startDate and endDate are required'
        }
      });
      return;
    }

    const filters = {
      startDate: new Date(startDate as string),
      endDate: new Date(endDate as string),
      offerId: offerId as string | undefined,
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 20
    };

    const result = await reportingService.getOfferReport(publisherId, filters);

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get Sub ID performance report
 * @route GET /api/v1/publisher/reports/subids
 */
export const getSubIdReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const publisherId = req.user!.id;
    const {
      startDate,
      endDate,
      offerId,
      country,
      page,
      limit
    } = req.query;

    // Validate required parameters
    if (!startDate || !endDate) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'startDate and endDate are required'
        }
      });
      return;
    }

    const filters = {
      startDate: new Date(startDate as string),
      endDate: new Date(endDate as string),
      offerId: offerId as string | undefined,
      country: country as string | undefined,
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 20
    };

    const result = await reportingService.getSubIdReport(publisherId, filters);

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get country performance report
 * @route GET /api/v1/publisher/reports/countries
 */
export const getCountryReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const publisherId = req.user!.id;
    const {
      startDate,
      endDate,
      offerId,
      page,
      limit
    } = req.query;

    // Validate required parameters
    if (!startDate || !endDate) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'startDate and endDate are required'
        }
      });
      return;
    }

    const filters = {
      startDate: new Date(startDate as string),
      endDate: new Date(endDate as string),
      offerId: offerId as string | undefined,
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 20
    };

    const result = await reportingService.getCountryReport(publisherId, filters);

    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Export report in specified format
 * @route POST /api/v1/publisher/reports/export
 */
export const exportReport = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const publisherId = req.user!.id;
    const {
      format,
      reportType,
      startDate,
      endDate,
      filters
    } = req.body;

    // Validate required parameters
    if (!format || !reportType || !startDate || !endDate) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'format, reportType, startDate, and endDate are required'
        }
      });
      return;
    }

    // Validate format
    if (!['csv', 'excel', 'pdf'].includes(format)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'format must be csv, excel, or pdf'
        }
      });
      return;
    }

    // Validate report type
    if (!['clicks', 'conversions', 'offers', 'subids', 'countries'].includes(reportType)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'reportType must be clicks, conversions, offers, subids, or countries'
        }
      });
      return;
    }

    const exportFilters = {
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      ...(filters || {})
    };

    const result = await reportExportService.exportReport({
      format,
      reportType,
      publisherId,
      filters: exportFilters
    });

    // Set response headers for file download
    res.setHeader('Content-Type', result.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
    res.setHeader('Content-Length', result.buffer.length);

    res.send(result.buffer);
  } catch (error) {
    next(error);
  }
};
