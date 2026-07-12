import { config } from 'dotenv';
// config({ path: `.env.${process.env.NODE_ENV || 'development'}.local` });
config();
//TODO: figure out how to use multiple .env files
// export const CREDENTIALS = process.env.CREDENTIALS === 'true';
export const CREDENTIALS = true;
export const {
  NODE_ENV,
  PORT,
  MONGODB_URI,
  DB_HOST,
  DB_NAME,
  DB_USERNAME,
  DB_PASS,
  SECRET_KEY,
  REFRESH_SECRET_KEY,
  LOG_FORMAT,
  LOG_DIR,
  ORIGIN,
  COOKIE_DOMAIN,
  CLIENT_URL,
  BASE_URL,
  WS_URL,
} = process.env;

// ORIGIN doubles as a comma-separated allowlist of extra origins, e.g. "https://foo.com,https://bar.com"
const additionalOrigins = (ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// CORS Configuration
export const getCorsOrigins = () => {
  const env = process.env.NODE_ENV || 'development';

  // Origins driven by deploy env vars (CLIENT_URL/BASE_URL/ORIGIN) instead of hardcoded domains
  const configuredOrigins = [CLIENT_URL, BASE_URL, ...additionalOrigins].filter(Boolean) as string[];

  // Development origins
  const devOrigins = [
    'http://localhost:4200',
    'http://localhost:8080',
    'http://localhost:3000',
    'http://localhost:4000',
    'http://localhost:5000',
    'http://192.168.1.2:8080',
    'http://192.168.1.2:4200',
  ];

  // Mobile app origins (Capacitor/Android/iOS)
  const mobileOrigins = [
    'capacitor://localhost',
    'ionic://localhost',
    'file://',
    'http://localhost',
    'https://localhost',
  ];

  if (env === 'development') {
    return [...configuredOrigins, ...devOrigins, ...mobileOrigins];
  } else {
    return [...configuredOrigins, ...mobileOrigins];
  }
};

// Extra hosts allowed to be fetched/connected to from the served frontend (CSP connect-src)
export const getCspConnectSrc = (): string => {
  const hosts = [BASE_URL, WS_URL, CLIENT_URL, ...additionalOrigins].filter(Boolean) as string[];
  return hosts.join(' ');
};

// CORS Options
export const corsOptions = {
  origin: (origin: string, callback: (err: Error | null, allow?: boolean) => void) => {
    const allowedOrigins = getCorsOrigins();

    // Allow requests with no origin (like mobile apps or Postman)
    if (!origin) {
      return callback(null, true);
    }

    // Check if origin is allowed (exact match only — no startsWith/substring matching)
    if (allowedOrigins.some((allowedOrigin) => allowedOrigin === '*' || origin === allowedOrigin)) {
      return callback(null, true);
    }

    console.log(`CORS blocked origin: ${origin}`);
    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'X-Requested-With',
    'Accept',
    'Origin',
    'Access-Control-Request-Method',
    'Access-Control-Request-Headers',
  ],
  exposedHeaders: ['Content-Length', 'X-Requested-With'],
  maxAge: 86400, // 24 hours
};
