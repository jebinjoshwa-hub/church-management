export type AppTheme = {
  isDark: boolean;
  bg: string;
  card: string;
  cardAlt: string;
  text: string;
  muted: string;
  border: string;
  primary: string;
  primarySoft: string;
  secondary: string;
  secondarySoft: string;
  success: string;
  warning: string;
  danger: string;
  // Accent palette for colorful cards
  violet: string;
  violetSoft: string;
  coral: string;
  coralSoft: string;
  sky: string;
  skySoft: string;
  amber: string;
  amberSoft: string;
  emerald: string;
  emeraldSoft: string;
};

export const getTheme = (isDark: boolean): AppTheme => ({
  isDark,
  bg: isDark ? '#0D0D12' : '#FFFFFF',
  card: isDark ? '#1A1A24' : '#FFFFFF',
  cardAlt: isDark ? '#111118' : '#F0F0F4',
  text: isDark ? '#F2F2F7' : '#1A1A2E',
  muted: isDark ? '#8A8A9A' : '#6B7280',
  border: isDark ? '#2A2A3A' : '#E8EBF0',
  primary: '#8B5CF6',
  primarySoft: isDark ? '#2D1B69' : '#EDE9FE',
  secondary: '#F97316',
  secondarySoft: isDark ? '#4A1A06' : '#FFF0E6',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  // Solid accent colors for stat cards
  violet: '#7C3AED',
  violetSoft: isDark ? '#2D1B69' : '#EDE9FE',
  coral: '#F97316',
  coralSoft: isDark ? '#4A1A06' : '#FFF0E6',
  sky: '#0EA5E9',
  skySoft: isDark ? '#0C2A3D' : '#E0F2FE',
  amber: '#F59E0B',
  amberSoft: isDark ? '#3D2500' : '#FEF3C7',
  emerald: '#10B981',
  emeraldSoft: isDark ? '#052E1E' : '#D1FAE5',
});
