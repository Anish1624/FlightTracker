import 'dotenv/config';

// Central place for reading environment variables with safe defaults
export const config = {
  port: Number(process.env.PORT || 5000),
  airlabsApiKey: process.env.AIRLABS_API_KEY || '',
  airlabsBaseUrl: process.env.AIRLABS_BASE_URL || 'https://airlabs.co/api/v9',
  cacheTtlSeconds: Number(process.env.CACHE_TTL_SECONDS || 90),
  demoMode: String(process.env.DEMO_MODE || 'false').toLowerCase() === 'true',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
};
