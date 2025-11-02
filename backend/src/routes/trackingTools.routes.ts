import { Router } from 'express';
import trackingToolsController from '../controllers/trackingTools.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { 
  createApiKeySchema, 
  postbackSettingsSchema,
  postbackLogsQuerySchema 
} from '../utils/validationSchemas';
import { UserRole } from '../models/User';

const router = Router();

// All routes require authentication and publisher role
router.use(authenticate);
router.use(requireRole([UserRole.PUBLISHER]));

/**
 * API Key Management Routes
 */

// GET /api/v1/publisher/tools/api-keys - Get all API keys
router.get('/api-keys', trackingToolsController.getApiKeys);

// POST /api/v1/publisher/tools/api-keys - Create new API key
router.post(
  '/api-keys',
  validate(createApiKeySchema),
  trackingToolsController.createApiKey
);

// DELETE /api/v1/publisher/tools/api-keys/:keyId - Delete API key
router.delete('/api-keys/:keyId', trackingToolsController.deleteApiKey);

/**
 * Postback Configuration Routes
 */

// GET /api/v1/publisher/tools/postbacks - Get postback settings
router.get('/postbacks', trackingToolsController.getPostbackSettings);

// PUT /api/v1/publisher/tools/postbacks - Update postback settings
router.put(
  '/postbacks',
  validate(postbackSettingsSchema),
  trackingToolsController.updatePostbackSettings
);

/**
 * Postback Logs Routes
 */

// GET /api/v1/publisher/tools/postback-logs - Get postback logs
router.get(
  '/postback-logs',
  validate(postbackLogsQuerySchema, 'query'),
  trackingToolsController.getPostbackLogs
);

export default router;
