import apiKeyService, { CreateApiKeyParams, ApiKeyWithPlainKey } from './apiKey.service';
import postbackService from './postback.service';
import ApiKey from '../models/ApiKey';
import PostbackSettings from '../models/PostbackSettings';
import PostbackLog from '../models/PostbackLog';

export interface UpdatePostbackSettingsParams {
  postbackUrl: string;
  method?: 'GET' | 'POST';
  enabled?: boolean;
}

export class TrackingToolsService {
  /**
   * Create a new API key for a publisher
   */
  async createApiKey(params: CreateApiKeyParams): Promise<ApiKeyWithPlainKey> {
    return await apiKeyService.createApiKey(params);
  }

  /**
   * Get all API keys for a publisher
   */
  async getApiKeys(userId: string): Promise<ApiKey[]> {
    return await apiKeyService.getUserApiKeys(userId);
  }

  /**
   * Delete an API key
   */
  async deleteApiKey(keyId: string, userId: string): Promise<boolean> {
    return await apiKeyService.deleteApiKey(keyId, userId);
  }

  /**
   * Get postback settings for a publisher
   */
  async getPostbackSettings(publisherId: string): Promise<PostbackSettings | null> {
    return await postbackService.getPostbackSettings(publisherId);
  }

  /**
   * Update postback settings for a publisher
   */
  async updatePostbackSettings(
    publisherId: string,
    params: UpdatePostbackSettingsParams
  ): Promise<PostbackSettings> {
    return await postbackService.upsertPostbackSettings(
      publisherId,
      params.postbackUrl,
      params.method || 'GET',
      params.enabled !== undefined ? params.enabled : true
    );
  }

  /**
   * Get postback logs for a publisher
   */
  async getPostbackLogs(
    publisherId: string,
    page: number = 1,
    limit: number = 20
  ): Promise<{ logs: PostbackLog[]; total: number; page: number; totalPages: number }> {
    const offset = (page - 1) * limit;
    const { logs, total } = await postbackService.getPostbackLogs(publisherId, limit, offset);

    return {
      logs,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }
}

export default new TrackingToolsService();
