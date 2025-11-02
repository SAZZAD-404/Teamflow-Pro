import { Transaction } from 'sequelize';
import PaymentSettings, { PaymentMethod } from '../models/PaymentSettings';
import Payment, { PaymentType, PaymentStatus } from '../models/Payment';
import User from '../models/User';
import { sequelize } from '../config/database';
import { logger } from '../utils/logger';
import crypto from 'crypto';

export interface PaymentSettingsInput {
  method: PaymentMethod;
  paypalEmail?: string;
  bankAccountName?: string;
  bankAccountNumber?: string;
  bankName?: string;
  bankRoutingNumber?: string;
  cryptoWalletAddress?: string;
  minimumPayout?: number;
}

export interface PayoutRequestInput {
  amount: number;
}

export class PaymentService {
  /**
   * Get payment settings for a user
   */
  async getPaymentSettings(userId: string): Promise<PaymentSettings | null> {
    try {
      const settings = await PaymentSettings.findOne({
        where: { user_id: userId }
      });

      return settings;
    } catch (error) {
      logger.error('Error fetching payment settings:', error);
      throw new Error('Failed to fetch payment settings');
    }
  }

  /**
   * Create or update payment settings for a user
   */
  async upsertPaymentSettings(
    userId: string,
    settingsData: PaymentSettingsInput
  ): Promise<PaymentSettings> {
    try {
      // Validate payment method details
      this.validatePaymentMethodDetails(settingsData);

      // Check if settings already exist
      const existingSettings = await PaymentSettings.findOne({
        where: { user_id: userId }
      });

      if (existingSettings) {
        // Update existing settings
        await existingSettings.update({
          method: settingsData.method,
          paypal_email: settingsData.paypalEmail || null,
          bank_account_name: settingsData.bankAccountName || null,
          bank_account_number: settingsData.bankAccountNumber || null,
          bank_name: settingsData.bankName || null,
          bank_routing_number: settingsData.bankRoutingNumber || null,
          crypto_wallet_address: settingsData.cryptoWalletAddress || null,
          minimum_payout: settingsData.minimumPayout || 50.00
        });

        return existingSettings;
      } else {
        // Create new settings
        const newSettings = await PaymentSettings.create({
          user_id: userId,
          method: settingsData.method,
          paypal_email: settingsData.paypalEmail || null,
          bank_account_name: settingsData.bankAccountName || null,
          bank_account_number: settingsData.bankAccountNumber || null,
          bank_name: settingsData.bankName || null,
          bank_routing_number: settingsData.bankRoutingNumber || null,
          crypto_wallet_address: settingsData.cryptoWalletAddress || null,
          minimum_payout: settingsData.minimumPayout || 50.00
        });

        return newSettings;
      }
    } catch (error) {
      logger.error('Error upserting payment settings:', error);
      throw error;
    }
  }

  /**
   * Validate payment method details
   */
  private validatePaymentMethodDetails(settingsData: PaymentSettingsInput): void {
    switch (settingsData.method) {
      case PaymentMethod.PAYPAL:
        if (!settingsData.paypalEmail) {
          throw new Error('PayPal email is required for PayPal payment method');
        }
        break;
      case PaymentMethod.BANK_TRANSFER:
        if (!settingsData.bankAccountName || !settingsData.bankAccountNumber || 
            !settingsData.bankName || !settingsData.bankRoutingNumber) {
          throw new Error('All bank details are required for bank transfer payment method');
        }
        break;
      case PaymentMethod.CRYPTOCURRENCY:
        if (!settingsData.cryptoWalletAddress) {
          throw new Error('Crypto wallet address is required for cryptocurrency payment method');
        }
        break;
      default:
        throw new Error('Invalid payment method');
    }
  }

  /**
   * Get payment history for a user
   */
  async getPaymentHistory(
    userId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<{ payments: Payment[]; total: number; pages: number }> {
    try {
      const offset = (page - 1) * limit;

      const { count, rows } = await Payment.findAndCountAll({
        where: { user_id: userId },
        order: [['created_at', 'DESC']],
        limit,
        offset
      });

      return {
        payments: rows,
        total: count,
        pages: Math.ceil(count / limit)
      };
    } catch (error) {
      logger.error('Error fetching payment history:', error);
      throw new Error('Failed to fetch payment history');
    }
  }

  /**
   * Request a payout
   */
  async requestPayout(
    userId: string,
    payoutData: PayoutRequestInput
  ): Promise<Payment> {
    const transaction: Transaction = await sequelize.transaction();

    try {
      // Get user
      const user = await User.findByPk(userId, { transaction });
      if (!user) {
        throw new Error('User not found');
      }

      // Get payment settings
      const settings = await PaymentSettings.findOne({
        where: { user_id: userId },
        transaction
      });

      if (!settings) {
        throw new Error('Payment settings not configured. Please configure your payment method first.');
      }

      // Check minimum payout threshold
      if (payoutData.amount < settings.minimum_payout) {
        throw new Error(`Minimum payout amount is ${settings.minimum_payout}`);
      }

      // Check if user has sufficient balance
      if (user.current_balance < payoutData.amount) {
        throw new Error('Insufficient balance for payout request');
      }

      // Create payment record
      const payment = await Payment.create({
        user_id: userId,
        type: PaymentType.PAYOUT,
        amount: payoutData.amount,
        method: settings.method,
        status: PaymentStatus.PENDING,
        transaction_reference: this.generateTransactionReference(),
        notes: `Payout request via ${settings.method}`
      }, { transaction });

      // Deduct from current balance and add to pending balance
      await user.update({
        current_balance: parseFloat(user.current_balance.toString()) - payoutData.amount,
        pending_balance: parseFloat(user.pending_balance.toString()) + payoutData.amount
      }, { transaction });

      await transaction.commit();

      logger.info(`Payout requested: User ${userId}, Amount ${payoutData.amount}`);

      return payment;
    } catch (error) {
      await transaction.rollback();
      logger.error('Error requesting payout:', error);
      throw error;
    }
  }

  /**
   * Generate invoice slip URL (placeholder for PDF generation)
   */
  async generateInvoiceSlip(paymentId: string): Promise<string> {
    try {
      const payment = await Payment.findByPk(paymentId, {
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'email', 'first_name', 'last_name', 'company_name']
          }
        ]
      });

      if (!payment) {
        throw new Error('Payment not found');
      }

      // Generate unique invoice filename
      const invoiceFilename = `invoice_${payment.id}_${Date.now()}.pdf`;
      const invoiceUrl = `/invoices/${invoiceFilename}`;

      // Update payment with invoice URL
      await payment.update({ invoice_url: invoiceUrl });

      // TODO: Implement actual PDF generation using a library like pdfkit or puppeteer
      // For now, we return a placeholder URL
      logger.info(`Invoice slip generated for payment ${paymentId}: ${invoiceUrl}`);

      return invoiceUrl;
    } catch (error) {
      logger.error('Error generating invoice slip:', error);
      throw new Error('Failed to generate invoice slip');
    }
  }

  /**
   * Generate unique transaction reference
   */
  private generateTransactionReference(): string {
    const timestamp = Date.now().toString(36);
    const randomStr = crypto.randomBytes(6).toString('hex');
    return `TXN_${timestamp}_${randomStr}`.toUpperCase();
  }

  /**
   * Get payment by ID
   */
  async getPaymentById(paymentId: string): Promise<Payment | null> {
    try {
      const payment = await Payment.findByPk(paymentId, {
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'email', 'first_name', 'last_name', 'company_name']
          }
        ]
      });

      return payment;
    } catch (error) {
      logger.error('Error fetching payment:', error);
      throw new Error('Failed to fetch payment');
    }
  }
}

export default new PaymentService();
