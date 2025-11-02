import cors, { CorsOptions } from 'cors';

/**
 * CORS configuration
 * Allows requests from specified origins with credentials
 */
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://localhost:5173', // Vite default port
  'http://localhost:5174'
];

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Request-Id',
    'X-API-Key'
  ],
  exposedHeaders: ['X-Request-Id'],
  maxAge: 86400 // 24 hours
};

export const corsMiddleware = cors(corsOptions);
