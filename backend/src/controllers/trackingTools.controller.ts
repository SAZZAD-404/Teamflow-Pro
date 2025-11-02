import { Request, Response } from 'express';
import trackingToolsService from '../services/trackingTools.service';

export class TrackingToolsController {
  /**
   * GET /api/v1/publisher/tools/api-keys
   * Get all API keys for the authenticated publisher
   */
  async getApiKeys(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;

      const apiKeys = await trackingToolsService.getApiKeys(userId);

      res.json({
        success: true,
        data: {
          apiKeys: apiKeys.map(key => ({
            id: key.id,
            name: key.name,
            lastUsedAt: key.last_used_at,
            createdAt: key.created_at,
            expiresAt: key.expires_at
          }))
        }
      });
    } catch (error) {
      console.error('Get API keys error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to retrieve API keys'
        }
      });
    }
  }

  /**
   * POST /api/v1/publisher/tools/api-keys
   * Create a new API key for the authenticated publisher
   */
  async createApiKey(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const { name, expiresAt } = req.body;

      const apiKey = await trackingToolsService.createApiKey({
        userId,
        name,
        expiresAt: expiresAt ? new Date(expiresAt) : undefined
      });

      res.status(201).json({
        success: true,
        data: {
          apiKey: {
            id: apiKey.id,
            name: apiKey.name,
            key: apiKey.plainKey, // Only shown once
            createdAt: apiKey.created_at,
            expiresAt: apiKey.expires_at
          }
        },
        message: 'API key created successfully. Please save it securely as it will not be shown again.'
      });
    } catch (error) {
      console.error('Create API key error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to create API key'
        }
      });
    }
  }

  /**
   * DELETE /api/v1/publisher/tools/api-keys/:keyId
   * Delete an API key
   */
  async deleteApiKey(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user!.id;
      const { keyId } = req.params;

      const deleted = await trackingToolsService.deleteApiKey(keyId, userId);

      if (!deleted) {
        res.status(404).json({
          success: false,
          error: {
            code: 'API_KEY_NOT_FOUND',
            message: 'API key not found or does not belong to you'
          }
        });
        return;
      }

      res.json({
        success: true,
        message: 'API key deleted successfully'
      });
    } catch (error) {
      console.error('Delete API key error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete API key'
        }
      });
    }
  }

  /**
   * GET /api/v1/publisher/tools/postbacks
   * Get postback settings for the authenticated publisher
   */
  async getPostbackSettings(req: Request, res: Response): Promise<void> {
    try {
      const publisherId = req.user!.id;

      const settings = await trackingToolsService.getPostbackSettings(publisherId);

      if (!settings) {
        res.json({
          success: true,
          data: {
            postbackSettings: null
          }
        });
        return;
      }

      res.json({
        success: true,
        data: {
          postbackSettings: {
            id: settings.id,
            postbackUrl: settings.postback_url,
            method: settings.method,
            enabled: settings.enabled,
            createdAt: settings.created_at,
            updatedAt: settings.updated_at
          }
        }
      });
    } catch (error) {
      console.error('Get postback settings error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to retrieve postback settings'
        }
      });
    }
  }

  /**
   * PUT /api/v1/publisher/tools/postbacks
   * Update postback settings for the authenticated publisher
   */
  async updatePostbackSettings(req: Request, res: Response): Promise<void> {
    try {
      const publisherId = req.user!.id;
      const { postbackUrl, method, enabled } = req.body;

      const settings = await trackingToolsService.updatePostbackSettings(publisherId, {
        postbackUrl,
        method,
        enabled
      });

      res.json({
        success: true,
        data: {
          postbackSettings: {
            id: settings.id,
            postbackUrl: settings.postback_url,
            method: settings.method,
            enabled: settings.enabled,
            createdAt: settings.created_at,
            updatedAt: settings.updated_at
          }
        },
        message: 'Postback settings updated successfully'
      });
    } catch (error) {
      console.error('Update postback settings error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to update postback settings'
        }
      });
    }
  }

  /**
   * GET /api/v1/publisher/tools/postback-logs
   * Get postback logs for the authenticated publisher
   */
  async getPostbackLogs(req: Request, res: Response): Promise<void> {
    try {
      const publisherId = req.user!.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const result = await trackingToolsService.getPostbackLogs(publisherId, page, limit);

      res.json({
        success: true,
        data: {
          logs: result.logs.map(log => ({
            id: log.id,
            conversionId: log.conversion_id,
            url: log.url,
            requestParams: log.request_params,
            responseCode: log.response_code,
            responseBody: log.response_body,
            status: log.status,
            retryCount: log.retry_count,
            createdAt: log.created_at
          })),
          pagination: {
            page: result.page,
            limit,
            total: result.total,
            totalPages: result.totalPages
          }
        }
      });
    } catch (error) {
      console.error('Get postback logs error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to retrieve postback logs'
        }
      });
    }
  }
}

export default new TrackingToolsController();
