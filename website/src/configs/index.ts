/**
 * Centralized configuration for the application.
 * All environment variables should be accessed through this file.
 */

export const configs = {
  // API Configuration
  apiBaseUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000/api',
  
  // App Branding
  appName: import.meta.env.VITE_APP_NAME || 'Graduation AI',
  appNameShort: import.meta.env.VITE_APP_NAME_SHORT || 'Graduation',
  
  // Auth Services
  googleAuthUrl: import.meta.env.VITE_GOOGLE_AUTH_URL || '#',
  
  // Environment info
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
};

export default configs;
