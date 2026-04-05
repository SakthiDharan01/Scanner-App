export const colors = {
  background: '#0a0e1a',
  backgroundDeep: '#111823',
  card: '#13182b',
  cardAlt: '#161e2c',
  border: '#2d3b4e',
  textPrimary: '#ffffff',
  textMuted: '#94a3b8',
  primary: '#ff4654',
  primaryMuted: '#ba3a46',
  accent: '#81bdf1',
  success: '#22c55e',
  warning: '#f59e0b',
  error: '#ef4444',
} as const;

export type AppColor = keyof typeof colors;
