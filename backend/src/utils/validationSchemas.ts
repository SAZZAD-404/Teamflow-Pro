import Joi from 'joi';

/**
 * Common validation schemas
 */

// UUID validation
export const uuidSchema = Joi.string().uuid({ version: 'uuidv4' });

// Email validation
export const emailSchema = Joi.string().email().lowercase().trim();

// Password validation (min 8 chars, 1 uppercase, 1 number)
export const passwordSchema = Joi.string()
  .min(8)
  .pattern(/^(?=.*[A-Z])(?=.*\d)/)
  .message('Password must be at least 8 characters with 1 uppercase letter and 1 number');

// Role validation
export const roleSchema = Joi.string().valid('publisher', 'advertiser', 'admin');

// Status validation
export const statusSchema = Joi.string().valid('active', 'suspended', 'banned');

// Date range validation
export const dateRangeSchema = Joi.object({
  startDate: Joi.date().iso(),
  endDate: Joi.date().iso().min(Joi.ref('startDate'))
});

// Pagination validation
export const paginationSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20)
});

// Sort validation
export const sortSchema = Joi.object({
  sortBy: Joi.string(),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc')
});

/**
 * Authentication schemas
 */
export const loginSchema = Joi.object({
  email: emailSchema.required(),
  password: Joi.string().required()
});

export const registerSchema = Joi.object({
  email: emailSchema.required(),
  password: passwordSchema.required(),
  role: roleSchema.required(),
  firstName: Joi.string().trim().min(1).max(100).required(),
  lastName: Joi.string().trim().min(1).max(100).required(),
  companyName: Joi.string().trim().max(255).optional()
});

export const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required()
});

/**
 * User management schemas
 */
export const updateUserSchema = Joi.object({
  firstName: Joi.string().trim().min(1).max(100),
  lastName: Joi.string().trim().min(1).max(100),
  companyName: Joi.string().trim().max(255).allow(''),
  status: statusSchema
}).min(1);

export const updateBalanceSchema = Joi.object({
  amount: Joi.number().required(),
  reason: Joi.string().trim().min(1).required()
});

/**
 * Offer schemas
 */
export const createOfferSchema = Joi.object({
  name: Joi.string().trim().min(1).max(255).required(),
  description: Joi.string().trim().allow(''),
  offerType: Joi.string().required(),
  payoutType: Joi.string().valid('cpa', 'cpl', 'cpi', 'cps').required(),
  payoutAmount: Joi.number().positive().required(),
  dailyCap: Joi.number().integer().positive().optional(),
  allowedCountries: Joi.array().items(Joi.string().length(2)).optional(),
  allowedTrafficSources: Joi.array().items(Joi.string()).optional(),
  termsAndConditions: Joi.string().trim().allow('')
});

export const updateOfferSchema = Joi.object({
  name: Joi.string().trim().min(1).max(255),
  description: Joi.string().trim().allow(''),
  offerType: Joi.string(),
  payoutType: Joi.string().valid('cpa', 'cpl', 'cpi', 'cps'),
  payoutAmount: Joi.number().positive(),
  dailyCap: Joi.number().integer().positive().allow(null),
  status: Joi.string().valid('pending', 'active', 'paused', 'rejected'),
  allowedCountries: Joi.array().items(Joi.string().length(2)),
  allowedTrafficSources: Joi.array().items(Joi.string()),
  termsAndConditions: Joi.string().trim().allow('')
}).min(1);

export const offerFilterSchema = Joi.object({
  country: Joi.string().length(2),
  category: Joi.string(),
  offerType: Joi.string(),
  payoutType: Joi.string().valid('cpa', 'cpl', 'cpi', 'cps'),
  deviceType: Joi.string(),
  minPayout: Joi.number().positive(),
  maxPayout: Joi.number().positive(),
  status: Joi.string().valid('pending', 'active', 'paused', 'rejected'),
  ...paginationSchema.describe().keys,
  ...sortSchema.describe().keys
});

export const offerRequestSchema = Joi.object({
  offerId: uuidSchema.required()
});

/**
 * Payment schemas
 */
export const paymentSettingsSchema = Joi.object({
  method: Joi.string().valid('paypal', 'bank_transfer', 'cryptocurrency').required(),
  paypalEmail: Joi.string().email().when('method', {
    is: 'paypal',
    then: Joi.required()
  }),
  bankAccountName: Joi.string().when('method', {
    is: 'bank_transfer',
    then: Joi.required()
  }),
  bankAccountNumber: Joi.string().when('method', {
    is: 'bank_transfer',
    then: Joi.required()
  }),
  bankName: Joi.string().when('method', {
    is: 'bank_transfer',
    then: Joi.required()
  }),
  bankRoutingNumber: Joi.string().when('method', {
    is: 'bank_transfer',
    then: Joi.required()
  }),
  cryptoWalletAddress: Joi.string().when('method', {
    is: 'cryptocurrency',
    then: Joi.required()
  }),
  minimumPayout: Joi.number().positive().default(50)
});

export const payoutRequestSchema = Joi.object({
  amount: Joi.number().positive().required()
});

export const depositSchema = Joi.object({
  amount: Joi.number().positive().required(),
  method: Joi.string().valid('stripe', 'paypal', 'bank_transfer').required(),
  paymentToken: Joi.string().when('method', {
    is: Joi.valid('stripe', 'paypal'),
    then: Joi.required()
  })
});

/**
 * Report schemas
 */
export const reportQuerySchema = Joi.object({
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().min(Joi.ref('startDate')).required(),
  offerId: uuidSchema.optional(),
  publisherId: uuidSchema.optional(),
  advertiserId: uuidSchema.optional(),
  country: Joi.string().length(2).optional(),
  status: Joi.string().optional(),
  ...paginationSchema.describe().keys
});

export const exportReportSchema = Joi.object({
  format: Joi.string().valid('csv', 'excel', 'pdf').required(),
  reportType: Joi.string().required(),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date().iso().min(Joi.ref('startDate')).required(),
  filters: Joi.object().optional()
});

/**
 * Tracking schemas
 */
export const clickTrackingSchema = Joi.object({
  offerId: uuidSchema.required(),
  publisherId: uuidSchema.required(),
  subId1: Joi.string().max(255).optional(),
  subId2: Joi.string().max(255).optional(),
  subId3: Joi.string().max(255).optional(),
  subId4: Joi.string().max(255).optional(),
  subId5: Joi.string().max(255).optional()
});

export const conversionTrackingSchema = Joi.object({
  transactionId: Joi.string().max(255).required(),
  clickId: uuidSchema.optional(),
  offerId: uuidSchema.required(),
  publisherId: uuidSchema.required(),
  payoutAmount: Joi.number().positive().optional()
});

/**
 * API Key schemas
 */
export const createApiKeySchema = Joi.object({
  name: Joi.string().trim().max(100).optional(),
  expiresAt: Joi.date().iso().greater('now').optional()
});

/**
 * Postback schemas
 */
export const postbackSettingsSchema = Joi.object({
  postbackUrl: Joi.string().uri().required(),
  method: Joi.string().valid('GET', 'POST').default('GET'),
  enabled: Joi.boolean().default(true)
});

export const postbackLogsQuerySchema = Joi.object({
  ...paginationSchema.describe().keys
});

/**
 * System settings schemas
 */
export const systemSettingsSchema = Joi.object({
  siteName: Joi.string().trim().max(255),
  logoUrl: Joi.string().uri().allow(''),
  defaultCommissionRate: Joi.number().min(0).max(100),
  minimumPayoutThreshold: Joi.number().positive(),
  ipWhitelist: Joi.array().items(Joi.string()),
  paymentMethods: Joi.array().items(Joi.string().valid('stripe', 'paypal', 'bank_transfer', 'cryptocurrency'))
}).min(1);
