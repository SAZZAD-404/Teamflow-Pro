import { Request, Response } from 'express';
import paymentService from '../services/payment.service';
import { logger } from '../utils/logger';

export class PaymentController {
  /**
   * GET /api/v1/publisher/payments/settings
   * Get payment settings for the authenticated publisher
   */
  async getPaymentSettings(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;

      const settings = await paymentService.getPaymentSettings(userId);

      res.json({
        success: true,
        data: settings
      });
    } catch (error) {
      logger.error('Error in getPaymentSettings:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch payment settings'
        }
      });
    }
  }

  /**
   * PUT /api/v1/publisher/payments/settings
   * Create or update payment settings for the authenticated publisher
   */
  async updatePaymentSettings(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const settingsData = {
        method: req.body.method,
        paypalEmail: req.body.paypalEmail,
        bankAccountName: req.body.bankAccountName,
        bankAccountNumber: req.body.bankAccountNumber,
        bankName: req.body.bankName,
        bankRoutingNumber: req.body.bankRoutingNumber,
        cryptoWalletAddress: req.body.cryptoWalletAddress,
        minimumPayout: req.body.minimumPayout
      };

      const settings = await paymentService.upsertPaymentSettings(userId, settingsData);

      res.json({
        success: true,
        data: settings,
        message: 'Payment settings updated successfully'
      });
    } catch (error: any) {
      logger.error('Error in updatePaymentSettings:', error);
      
      if (error.message && error.message.includes('required')) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message
          }
        });
      } else {
        res.status(500).json({
          success: false,
          error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to update payment settings'
          }
        });
      }
    }
  }

  /**
   * GET /api/v1/publisher/payments/history
   * Get payment history for the authenticated publisher
   */
  async getPaymentHistory(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const result = await paymentService.getPaymentHistory(userId, page, limit);

      res.json({
        success: true,
        data: result.payments,
        pagination: {
          page,
          limit,
          total: result.total,
          pages: result.pages
        }
      });
    } catch (error) {
      logger.error('Error in getPaymentHistory:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch payment history'
        }
      });
    }
  }

  /**
   * POST /api/v1/publisher/payments/request
   * Request a payout
   */
  async requestPayout(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.userId;
      const payoutData = {
        amount: req.body.amount
      };

      const payment = await paymentService.requestPayout(userId, payoutData);

      // Generate invoice slip
      const invoiceUrl = await paymentService.generateInvoiceSlip(payment.id);

      res.status(201).json({
        success: true,
        data: {
          ...payment.get({ plain: true }),
          invoice_url: invoiceUrl
        },
        message: 'Payout request submitted successfully'
      });
    } catch (error: any) {
      logger.error('Error in requestPayout:', error);

      if (error.message && (
        error.message.includes('not configured') ||
        error.message.includes('Minimum payout') ||
        error.message.includes('Insufficient balance')
      )) {
        res.status(422).json({
          success: false,
          error: {
            code: 'BUSINESS_LOGIC_ERROR',
            message: error.message
          }
        });
      } else {
        res.status(500).json({
          success: false,
          error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Failed to process payout request'
          }
        });
      }
    }
  }
}

export default new PaymentController();
