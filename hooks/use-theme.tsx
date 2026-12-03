import { createContext, useContext, useState, ReactNode } from 'react';

export type AppTheme = {
  isDark: boolean;
  toggle: () => void;
  colors: typeof DARK;
};

export const DARK = {
  bg: '#0C0C0C',
  surface: '#161616',
  card: '#1A1A1A',
  accent: '#C8F05A',
  txt: '#F0F0F0',
  muted: '#666',
  border: '#2A2A2A',
  tabBar: '#111111',
  accentText: '#000000',
};

export const LIGHT = {
  bg: '#F7F7F5',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  accent: '#6AAF00',
  txt: '#111111',
  muted: '#888888',
  border: '#E8E8E8',
  tabBar: '#FFFFFF',
  accentText: '#FFFFFF',
};

const ThemeContext = createContext<AppTheme>({
  isDark: true,
  toggle: () => {},
  colors: DARK,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(true);
  return (
    <ThemeContext.Provider value={{ isDark, toggle: () => setIsDark(d => !d), colors: isDark ? DARK : LIGHT }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  return useContext(ThemeContext);
}
