import { Request, Response } from 'express';
import { authService } from '../services/auth.service';
import { logger } from '../utils/logger';

export class AuthController {
  /**
   * Register a new user
   * POST /api/v1/auth/register
   */
  async register(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, role, first_name, last_name, company_name } = req.body;

      const user = await authService.register({
        email,
        password,
        role,
        first_name,
        last_name,
        company_name
      });

      // Generate tokens
      const tokens = authService.generateTokens(user.id, user.email, user.role);

      // Remove password hash from response
      const userResponse = {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        first_name: user.first_name,
        last_name: user.last_name,
        company_name: user.company_name,
        created_at: user.created_at
      };

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: userResponse,
          tokens
        }
      });
    } catch (error: any) {
      logger.error('Registration error:', error);
      
      if (error.message === 'User with this email already exists') {
        res.status(409).json({
          success: false,
          error: {
            code: 'DUPLICATE_ENTRY',
            message: error.message
          }
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to register user'
        }
      });
    }
  }

  /**
   * Login user
   * POST /api/v1/auth/login
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password } = req.body;
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const userAgent = req.get('user-agent') || 'unknown';

      const { user, tokens } = await authService.login(email, password);

      // Store login attempt info in request for login history middleware
      (req as any).loginAttempt = {
        userId: user.id,
        ip,
        userAgent,
        status: 'success'
      };

      // Remove password hash from response
      const userResponse = {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        first_name: user.first_name,
        last_name: user.last_name,
        company_name: user.company_name,
        current_balance: user.current_balance,
        pending_balance: user.pending_balance,
        last_login_at: user.last_login_at
      };

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          user: userResponse,
          tokens
        }
      });
    } catch (error: any) {
      logger.error('Login error:', error);

      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const userAgent = req.get('user-agent') || 'unknown';

      // Store failed login attempt
      (req as any).loginAttempt = {
        userId: null,
        ip,
        userAgent,
        status: 'failed'
      };

      if (error.message === 'Invalid credentials') {
        res.status(401).json({
          success: false,
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Invalid email or password'
          }
        });
        return;
      }

      if (error.message === 'Account is suspended or banned') {
        res.status(403).json({
          success: false,
          error: {
            code: 'ACCOUNT_SUSPENDED',
            message: error.message
          }
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Login failed'
        }
      });
    }
  }

  /**
   * Logout user
   * POST /api/v1/auth/logout
   */
  async logout(req: Request, res: Response): Promise<void> {
    try {
      // In a production system, you would invalidate the token here
      // by adding it to a blacklist in Redis with TTL equal to token expiration
      // For now, we'll just return success
      
      res.status(200).json({
        success: true,
        message: 'Logout successful'
      });
    } catch (error) {
      logger.error('Logout error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Logout failed'
        }
      });
    }
  }

  /**
   * Refresh access token
   * POST /api/v1/auth/refresh-token
   */
  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      const tokens = await authService.refreshAccessToken(refreshToken);

      res.status(200).json({
        success: true,
        message: 'Token refreshed successfully',
        data: { tokens }
      });
    } catch (error: any) {
      logger.error('Token refresh error:', error);

      if (error.message === 'TOKEN_EXPIRED') {
        res.status(401).json({
          success: false,
          error: {
            code: 'TOKEN_EXPIRED',
            message: 'Refresh token has expired'
          }
        });
        return;
      }

      if (error.message === 'TOKEN_INVALID' || error.message === 'Invalid token type') {
        res.status(401).json({
          success: false,
          error: {
            code: 'TOKEN_INVALID',
            message: 'Invalid refresh token'
          }
        });
        return;
      }

      if (error.message === 'User not found' || error.message === 'User account is not active') {
        res.status(403).json({
          success: false,
          error: {
            code: 'ACCOUNT_SUSPENDED',
            message: 'User account is not active'
          }
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to refresh token'
        }
      });
    }
  }

  /**
   * Get current user info
   * GET /api/v1/auth/me
   */
  async getCurrentUser(req: Request, res: Response): Promise<void> {
    try {
      const userId = (req as any).user?.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED',
            message: 'User not authenticated'
          }
        });
        return;
      }

      const user = await authService.getUserById(userId);

      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            code: 'RESOURCE_NOT_FOUND',
            message: 'User not found'
          }
        });
        return;
      }

      // Remove password hash from response
      const userResponse = {
        id: user.id,
        email: user.email,
        role: user.role,
        status: user.status,
        first_name: user.first_name,
        last_name: user.last_name,
        company_name: user.company_name,
        current_balance: user.current_balance,
        pending_balance: user.pending_balance,
        last_login_at: user.last_login_at,
        created_at: user.created_at
      };

      res.status(200).json({
        success: true,
        data: { user: userResponse }
      });
    } catch (error) {
      logger.error('Get current user error:', error);
      res.status(500).json({
        success: false,
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch user information'
        }
      });
    }
  }
}

export const authController = new AuthController();
