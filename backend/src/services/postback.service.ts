import axios, { AxiosError } from 'axios';
import PostbackSettings from '../models/PostbackSettings';
import PostbackLog, { PostbackStatus } from '../models/PostbackLog';
import Conversion from '../models/Conversion';
import Click from '../models/Click';

export interface PostbackParams {
  conversionId: string;
  publisherId: string;
  offerId: string;
  transactionId: string;
  payoutAmount: number;
  subId1?: string;
  subId2?: string;
  subId3?: string;
  subId4?: string;
  subId5?: string;
}

export class PostbackService {
  private readonly MAX_RETRIES = 3;
  private readonly TIMEOUT_MS = 10000; // 10 seconds

  /**
   * Build postback URL with parameters
   */
  private buildPostbackUrl(baseUrl: string, params: PostbackParams): string {
    const url = new URL(baseUrl);
    
    // Add standard parameters
    url.searchParams.append('conversion_id', params.conversionId);
    url.searchParams.append('offer_id', params.offerId);
    url.searchParams.append('transaction_id', params.transactionId);
    url.searchParams.append('payout', params.payoutAmount.toString());
    
    // Add Sub ID parameters if available
    if (params.subId1) url.searchParams.append('sub_id_1', params.subId1);
    if (params.subId2) url.searchParams.append('sub_id_2', params.subId2);
    if (params.subId3) url.searchParams.append('sub_id_3', params.subId3);
    if (params.subId4) url.searchParams.append('sub_id_4', params.subId4);
    if (params.subId5) url.searchParams.append('sub_id_5', params.subId5);
    
    return url.toString();
  }

  /**
   * Calculate exponential backoff delay
   */
  private getRetryDelay(retryCount: number): number {
    // Exponential backoff: 2^retryCount seconds
    return Math.pow(2, retryCount) * 1000;
  }

  /**
   * Send postback HTTP request
   */
  private async sendPostbackRequest(
    url: string,
    method: 'GET' | 'POST',
    params: PostbackParams
  ): Promise<{ statusCode: number; body: string }> {
    try {
      const response = await axios({
        method,
        url,
        timeout: this.TIMEOUT_MS,
        validateStatus: () => true, // Don't throw on any status code
        ...(method === 'POST' && {
          data: {
            conversion_id: params.conversionId,
            offer_id: params.offerId,
            transaction_id: params.transactionId,
            payout: params.payoutAmount,
            sub_id_1: params.subId1,
            sub_id_2: params.subId2,
            sub_id_3: params.subId3,
            sub_id_4: params.subId4,
            sub_id_5: params.subId5
          }
        })
      });

      return {
        statusCode: response.status,
        body: typeof response.data === 'string' 
          ? response.data 
          : JSON.stringify(response.data)
      };
    } catch (error) {
      const axiosError = error as AxiosError;
      throw new Error(axiosError.message || 'Postback request failed');
    }
  }

  /**
   * Send postback notification for a conversion
   */
  async sendPostback(params: PostbackParams): Promise<void> {
    // Get publisher's postback settings
    const settings = await PostbackSettings.findOne({
      where: {
        publisher_id: params.publisherId,
        enabled: true
      }
    });

    if (!settings) {
      console.log(`No postback settings found for publisher ${params.publisherId}`);
      return;
    }

    const url = this.buildPostbackUrl(settings.postback_url, params);
    
    // Create initial log entry
    const log = await PostbackLog.create({
      publisher_id: params.publisherId,
      conversion_id: params.conversionId,
      url,
      request_params: JSON.stringify(params),
      status: PostbackStatus.PENDING,
      retry_count: 0
    });

    // Send postback with retry logic
    await this.sendWithRetry(log.id, url, settings.method, params);
  }

  /**
   * Send postback with retry logic (3 attempts with exponential backoff)
   */
  private async sendWithRetry(
    logId: string,
    url: string,
    method: 'GET' | 'POST',
    params: PostbackParams,
    retryCount: number = 0
  ): Promise<void> {
    try {
      const result = await this.sendPostbackRequest(url, method, params);

      // Consider 2xx status codes as success
      const isSuccess = result.statusCode >= 200 && result.statusCode < 300;

      await PostbackLog.update(
        {
          response_code: result.statusCode,
          response_body: result.body.substring(0, 1000), // Limit body size
          status: isSuccess ? PostbackStatus.SUCCESS : PostbackStatus.FAILED,
          retry_count: retryCount
        },
        { where: { id: logId } }
      );

      if (!isSuccess && retryCount < this.MAX_RETRIES) {
        // Schedule retry with exponential backoff
        const delay = this.getRetryDelay(retryCount);
        console.log(`Postback failed (attempt ${retryCount + 1}), retrying in ${delay}ms`);
        
        setTimeout(() => {
          this.sendWithRetry(logId, url, method, params, retryCount + 1);
        }, delay);
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      await PostbackLog.update(
        {
          response_body: errorMessage.substring(0, 1000),
          status: PostbackStatus.FAILED,
          retry_count: retryCount
        },
        { where: { id: logId } }
      );

      if (retryCount < this.MAX_RETRIES) {
        // Schedule retry with exponential backoff
        const delay = this.getRetryDelay(retryCount);
        console.log(`Postback error (attempt ${retryCount + 1}), retrying in ${delay}ms`);
        
        setTimeout(() => {
          this.sendWithRetry(logId, url, method, params, retryCount + 1);
        }, delay);
      } else {
        console.error(`Postback failed after ${this.MAX_RETRIES} attempts:`, errorMessage);
      }
    }
  }

  /**
   * Get postback settings for a publisher
   */
  async getPostbackSettings(publisherId: string): Promise<PostbackSettings | null> {
    return await PostbackSettings.findOne({
      where: { publisher_id: publisherId }
    });
  }

  /**
   * Update or create postback settings for a publisher
   */
  async upsertPostbackSettings(
    publisherId: string,
    postbackUrl: string,
    method: 'GET' | 'POST' = 'GET',
    enabled: boolean = true
  ): Promise<PostbackSettings> {
    const [settings] = await PostbackSettings.upsert({
      publisher_id: publisherId,
      postback_url: postbackUrl,
      method,
      enabled
    });

    return settings;
  }

  /**
   * Get postback logs for a publisher
   */
  async getPostbackLogs(
    publisherId: string,
    limit: number = 100,
    offset: number = 0
  ): Promise<{ logs: PostbackLog[]; total: number }> {
    const { rows, count } = await PostbackLog.findAndCountAll({
      where: { publisher_id: publisherId },
      order: [['created_at', 'DESC']],
      limit,
      offset,
      include: [
        {
          model: Conversion,
          as: 'conversion',
          attributes: ['id', 'transaction_id', 'payout_amount', 'status']
        }
      ]
    });

    return {
      logs: rows,
      total: count
    };
  }

  /**
   * Trigger postback for a conversion (called when conversion is recorded)
   */
  async triggerPostbackForConversion(conversionId: string): Promise<void> {
    const conversion = await Conversion.findByPk(conversionId, {
      include: [
        {
          model: Click,
          as: 'click',
          attributes: ['sub_id_1', 'sub_id_2', 'sub_id_3', 'sub_id_4', 'sub_id_5']
        }
      ]
    });

    if (!conversion) {
      console.error(`Conversion ${conversionId} not found`);
      return;
    }

    const params: PostbackParams = {
      conversionId: conversion.id,
      publisherId: conversion.publisher_id,
      offerId: conversion.offer_id,
      transactionId: conversion.transaction_id,
      payoutAmount: parseFloat(conversion.payout_amount.toString()),
      subId1: conversion.click?.sub_id_1,
      subId2: conversion.click?.sub_id_2,
      subId3: conversion.click?.sub_id_3,
      subId4: conversion.click?.sub_id_4,
      subId5: conversion.click?.sub_id_5
    };

    // Send postback asynchronously (don't wait)
    this.sendPostback(params).catch(err => {
      console.error('Failed to send postback:', err);
    });
  }
}

export default new PostbackService();
