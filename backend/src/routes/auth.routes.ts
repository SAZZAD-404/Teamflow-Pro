import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { loginHistoryController } from '../controllers/loginHistory.controller';
import { validateRequest } from '../middleware/validation.middleware';
import { authenticate } from '../middleware/auth.middleware';
import { loginHistoryMiddleware } from '../middleware/loginHistory.middleware';
import { loginRateLimiter } from '../middleware/rateLimiter.middleware';
import { registerSchema, loginSchema, refreshTokenSchema } from '../utils/validation';

const router = Router();

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post(
  '/register',
  validateRequest(registerSchema),
  authController.register.bind(authController)
);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post(
  '/login',
  loginRateLimiter,
  validateRequest(loginSchema),
  authController.login.bind(authController),
  loginHistoryMiddleware
);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post(
  '/logout',
  authenticate,
  authController.logout.bind(authController)
);

/**
 * @route   POST /api/v1/auth/refresh-token
 * @desc    Refresh access token
 * @access  Public
 */
router.post(
  '/refresh-token',
  validateRequest(refreshTokenSchema),
  authController.refreshToken.bind(authController)
);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current user info
 * @access  Private
 */
router.get(
  '/me',
  authenticate,
  authController.getCurrentUser.bind(authController)
);

/**
 * @route   GET /api/v1/auth/login-history
 * @desc    Get login history for authenticated user
 * @access  Private
 */
router.get(
  '/login-history',
  authenticate,
  loginHistoryController.getLoginHistory.bind(loginHistoryController)
);

export default router;
