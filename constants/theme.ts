import { Platform } from 'react-native';

export const Colors = {
  background: '#F8F9FC',       // Soft off-white
  surface: '#FFFFFF',          // Pure white cards
  surfaceLight: '#F1F3F8',     // Subtle gray for inputs/hover

  primary: '#6C47FF',          // Vibrant Purple
  secondary: '#0EA5E9',        // Sky Blue
  accent: '#FF3B5C',           // Vibrant Pink for alerts

  text: '#1A1D26',             // Near-black
  textMuted: '#7C8293',        // Medium gray
  textDark: '#111827',         // Darkest

  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',

  border: 'rgba(0, 0, 0, 0.08)',
  glass: 'rgba(255, 255, 255, 0.85)',
};

export const Typography = {
  fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  h1: { fontSize: 32, fontWeight: 'bold' as const, letterSpacing: -1 },
  h2: { fontSize: 24, fontWeight: 'bold' as const, letterSpacing: -0.5 },
  h3: { fontSize: 20, fontWeight: '600' as const },
  body: { fontSize: 16, fontWeight: '400' as const, letterSpacing: 0.2 },
  caption: { fontSize: 14, fontWeight: '400' as const, letterSpacing: 0.1 },
  small: { fontSize: 12, fontWeight: '400' as const },
};

export const Layout = {
  padding: 16,
  radius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    round: 9999,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  }
};
