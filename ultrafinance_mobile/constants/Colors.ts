export const Colors = {
  primary: '#7C3AED',
  primaryDark: '#5B21B6',
  primaryLight: '#DDD6FE',
  accent: '#8B5CF6',
  background: '#FAFAFA',
  surface: '#FFFFFF',
  text: '#1F2937',
  textMuted: '#6B7280',
  income: '#10B981',
  expense: '#EF4444',
  border: '#E5E7EB',
} as const;

export type ColorName = keyof typeof Colors;
