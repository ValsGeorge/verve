import { config } from 'dotenv';
// config({ path: `.env.${process.env.NODE_ENV || 'development'}.local` });
config();
//TODO: figure out how to use multiple .env files
// export const CREDENTIALS = process.env.CREDENTIALS === 'true';
export const CREDENTIALS = true;
export const {
  NODE_ENV,
  PORT,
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
} = process.env;

// CORS Configuration
export const getCorsOrigins = () => {
  const env = process.env.NODE_ENV || 'development';

  // Base origins that are always allowed
  const baseOrigins = [
    'https://verve-iie4.onrender.com',
    'https://localhost',
    'http://localhost',
  ];

  // Development origins
  const devOrigins = [
    'http://localhost:4200',
    'http://localhost:8080',
    'http://localhost:3000',
    'http://localhost:4000',
    'http://localhost:5000',
    'http://192.168.1.2:8080',
    'http://192.168.1.2:4200',
    'capacitor://localhost',
    'ionic://localhost',
    'http://localhost',
    'https://localhost',
  ];

  // Production origins (add your production domains here)
  const prodOrigins = [
    'https://your-production-domain.com',
    'https://your-mobile-app-domain.com',
  ];

  // Mobile app origins (Capacitor/Android/iOS)
  const mobileOrigins = [
    'capacitor://localhost',
    'ionic://localhost',
    'file://',
    'http://localhost',
    'https://localhost',
    'capacitor://',
    'ionic://',
    'file://',
    'http://10.0.2.2', // Android emulator localhost
    'https://10.0.2.2', // Android emulator localhost
    'http://10.0.3.2', // Genymotion emulator localhost
    'https://10.0.3.2', // Genymotion emulator localhost
  ];

  if (env === 'development') {
    return [...baseOrigins, ...devOrigins, ...mobileOrigins];
  } else {
    return [...baseOrigins, ...prodOrigins, ...mobileOrigins];
  }
};

// CORS Options
export const corsOptions = {
  origin: (origin: string, callback: Function) => {
    const allowedOrigins = getCorsOrigins();

    // Allow requests with no origin (like mobile apps or Postman)
    if (!origin) {
      return callback(null, true);
    }

    // Check if origin is allowed
    if (
      allowedOrigins.some(
        (allowedOrigin) =>
          origin === allowedOrigin ||
          origin.startsWith(allowedOrigin) ||
          allowedOrigin === '*' ||
          (allowedOrigin.includes('localhost') && origin.includes('localhost'))
      )
    ) {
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
