import dotenv from 'dotenv';

dotenv.config();

const databaseUrl =
  process.env.DATABASE_URL ||
  'postgresql://postgres:postgres@localhost:5432/store_rating_db';

const isLocalDb =
  databaseUrl.includes('localhost') || databaseUrl.includes('127.0.0.1');

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  databaseUrl,
  pgSsl:
    process.env.PGSSL === 'true' ||
    databaseUrl.includes('sslmode=require') ||
    (process.env.NODE_ENV === 'production' && !isLocalDb),
  jwtSecret:
    process.env.JWT_SECRET ||
    'dev-store-rating-platform-secret-change-in-production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  dbDriver: process.env.DB_DRIVER || 'pg',
  pgliteDir: process.env.PGLITE_DIR || 'memory://',
  autoInitDb: process.env.AUTO_INIT_DB === 'true',
  serveStatic: process.env.SERVE_STATIC === 'true',
};
