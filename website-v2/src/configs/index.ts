/**
 * Centralized configuration for the application.
 * All environment variables should be accessed through this file.
 */

export const configs = {
  // API Configuration
  apiBaseUrl: import.meta.env.VITE_API_URL || "http://localhost:3344",
  frontendUrl: import.meta.env.VITE_FRONTEND_URL || "http://localhost:5174",
  // The old app (website/) still serves students and admins until Phase 5.
  studentAppUrl: import.meta.env.VITE_STUDENT_APP_URL || "http://localhost:5173",
  // App Branding
  appName: import.meta.env.VITE_APP_NAME || "TestMaker AI",
  appNameShort: import.meta.env.VITE_APP_NAME_SHORT || "testmaker",

  // Auth Services
  googleAuthUrl: import.meta.env.VITE_GOOGLE_AUTH_URL || "#",

  // Environment info
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
};

export default configs;
