import crypto from 'crypto';
import ApiKey from '../models/ApiKey';
import { Op } from 'sequelize';

export interface CreateApiKeyParams {
  userId: string;
  name?: string;
  expiresAt?: Date;
}

export interface ApiKeyWithPlainKey {
  id: string;
  name?: string;
  plainKey: string;
  created_at: Date;
  expires_at?: Date;
}

export class ApiKeyService {
  /**
   * Generate a secure API key using crypto.randomBytes
   * Format: pk_live_<32 random bytes in hex>
   */
  private generateApiKey(): string {
    const randomBytes = crypto.randomBytes(32);
    return `pk_live_${randomBytes.toString('hex')}`;
  }

  /**
   * Hash API key using SHA-256 before storage
   */
  private hashApiKey(apiKey: string): string {
    return crypto.createHash('sha256').update(apiKey).digest('hex');
  }

  /**
   * Create a new API key for a user
   * Returns the plain key (only shown once) and the stored record
   */
  async createApiKey(params: CreateApiKeyParams): Promise<ApiKeyWithPlainKey> {
    const plainKey = this.generateApiKey();
    const keyHash = this.hashApiKey(plainKey);

    const apiKey = await ApiKey.create({
      user_id: params.userId,
      key_hash: keyHash,
      name: params.name,
      expires_at: params.expiresAt
    });

    return {
      id: apiKey.id,
      name: apiKey.name,
      plainKey,
      created_at: apiKey.created_at,
      expires_at: apiKey.expires_at
    };
  }

  /**
   * Get all API keys for a user (without plain keys)
   */
  async getUserApiKeys(userId: string): Promise<ApiKey[]> {
    return await ApiKey.findAll({
      where: { user_id: userId },
      order: [['created_at', 'DESC']],
      attributes: ['id', 'name', 'last_used_at', 'created_at', 'expires_at']
    });
  }

  /**
   * Verify an API key and return the associated user ID
   * Also updates last_used_at timestamp
   */
  async verifyApiKey(plainKey: string): Promise<string | null> {
    const keyHash = this.hashApiKey(plainKey);

    const apiKey = await ApiKey.findOne({
      where: {
        key_hash: keyHash,
        [Op.or]: [
          { expires_at: null },
          { expires_at: { [Op.gt]: new Date() } }
        ]
      }
    });

    if (!apiKey) {
      return null;
    }

    // Update last used timestamp asynchronously
    apiKey.update({ last_used_at: new Date() }).catch(err => {
      console.error('Failed to update API key last_used_at:', err);
    });

    return apiKey.user_id;
  }

  /**
   * Delete an API key
   */
  async deleteApiKey(keyId: string, userId: string): Promise<boolean> {
    const result = await ApiKey.destroy({
      where: {
        id: keyId,
        user_id: userId
      }
    });

    return result > 0;
  }

  /**
   * Delete all expired API keys (cleanup job)
   */
  async deleteExpiredKeys(): Promise<number> {
    const result = await ApiKey.destroy({
      where: {
        expires_at: {
          [Op.lt]: new Date()
        }
      }
    });

    return result;
  }
}

export default new ApiKeyService();
