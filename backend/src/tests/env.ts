// Runs before any source module (and before dotenv) via jest's setupFiles.
// dotenv never overwrites vars that are already set, so this pins deterministic
// test values regardless of whether a local .env is present (it isn't in CI).
process.env.NODE_ENV = process.env.NODE_ENV || 'test';
process.env.PORT = process.env.PORT || '8000';
process.env.SECRET_KEY = process.env.SECRET_KEY || 'test-secret-key';
process.env.REFRESH_SECRET_KEY = process.env.REFRESH_SECRET_KEY || 'test-refresh-secret-key';
process.env.COOKIE_DOMAIN = process.env.COOKIE_DOMAIN || 'localhost';
process.env.LOG_FORMAT = process.env.LOG_FORMAT || 'dev';
process.env.LOG_DIR = process.env.LOG_DIR || 'logs';
process.env.ORIGIN = process.env.ORIGIN || '';
