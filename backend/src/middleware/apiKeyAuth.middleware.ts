import { Request, Response, NextFunction } from 'express';
import apiKeyService from '../services/apiKey.service';
import User from '../models/User';

/**
 * Middleware to authenticate requests using API key
 * Looks for API key in Authorization header: "Bearer <api_key>"
 * or in query parameter: ?api_key=<api_key>
 */
export const apiKeyAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let apiKey: string | undefined;

    // Check Authorization header first
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      apiKey = authHeader.substring(7);
    }

    // Fall back to query parameter
    if (!apiKey && req.query.api_key) {
      apiKey = req.query.api_key as string;
    }

    if (!apiKey) {
      res.status(401).json({
        success: false,
        error: {
          code: 'API_KEY_MISSING',
          message: 'API key is required. Provide it in Authorization header or api_key query parameter'
        }
      });
      return;
    }

    // Verify the API key
    const userId = await apiKeyService.verifyApiKey(apiKey);

    if (!userId) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_API_KEY',
          message: 'Invalid or expired API key'
        }
      });
      return;
    }

    // Load the user
    const user = await User.findByPk(userId);

    if (!user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: 'User associated with API key not found'
        }
      });
      return;
    }

    if (user.status !== 'active') {
      res.status(403).json({
        success: false,
        error: {
          code: 'ACCOUNT_SUSPENDED',
          message: 'User account is not active'
        }
      });
      return;
    }

    // Attach user to request object
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role
    };

    next();
  } catch (error) {
    console.error('API key authentication error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An error occurred during authentication'
      }
    });
  }
};
