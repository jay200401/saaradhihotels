import dotenv from 'dotenv';

dotenv.config();

function required(key: string, fallback?: string): string {
  const value = process.env[key] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required env var: ${key}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  isProd: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT ?? 5000),

  mongoUri: required('MONGO_URI', 'mongodb://127.0.0.1:27017/saaradhi'),

  jwt: {
    accessSecret: required('JWT_ACCESS_SECRET', 'dev_access_secret'),
    refreshSecret: required('JWT_REFRESH_SECRET', 'dev_refresh_secret'),
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '30d',
    cookieDomain: process.env.COOKIE_DOMAIN ?? 'localhost',
  },

  cors: {
    clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
    adminOrigin: process.env.ADMIN_ORIGIN ?? 'http://localhost:5174',
  },

  restaurantDefaults: {
    name: process.env.DEFAULT_RESTAURANT_NAME ?? 'Saaradhi Restaurant',
    gstPercent: Number(process.env.DEFAULT_GST_PERCENT ?? 5),
    serviceChargePercent: Number(process.env.DEFAULT_SERVICE_CHARGE_PERCENT ?? 0),
    packagingFee: Number(process.env.DEFAULT_PACKAGING_FEE ?? 20),
  },

  payment: {
    gateway: process.env.PAYMENT_GATEWAY ?? 'STUB',
    razorpayKeyId: process.env.RAZORPAY_KEY_ID ?? '',
    razorpayKeySecret: process.env.RAZORPAY_KEY_SECRET ?? '',
    webhookSecret: process.env.PAYMENT_WEBHOOK_SECRET ?? 'dev_webhook_secret',
  },

  rateLimit: {
    authWindowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS ?? 15 * 60 * 1000),
    authMax: Number(process.env.AUTH_RATE_LIMIT_MAX ?? 20),
  },

  logLevel: process.env.LOG_LEVEL ?? 'info',
};
