const fallbackBaseUrl = 'https://prismatic2k26.vercel.app';

export const env = {
  apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL || fallbackBaseUrl,
  defaultScanKey: process.env.EXPO_PUBLIC_DEFAULT_SCAN_KEY || '',
  defaultAdminKey: process.env.EXPO_PUBLIC_DEFAULT_ADMIN_KEY || '',
};
