import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = {
  bg: string;
  text: string;
  accent: string;
  sidebar: string;
  card: string;
  border: string;
};

const themes: Record<string, Theme> = {
  default: {
    bg: '#000000',
    text: '#ffffff',
    accent: '#ff0000',
    sidebar: '#111111',
    card: '#1a1a1a',
    border: 'rgba(255, 255, 255, 0.1)',
  },
  blue: {
    bg: '#001f3f',
    text: '#ffffff',
    accent: '#0074d9',
    sidebar: '#001a35',
    card: '#002a54',
    border: 'rgba(255, 255, 255, 0.15)',
  },
  green: {
    bg: '#002b00',
    text: '#ffffff',
    accent: '#2ecc40',
    sidebar: '#002000',
    card: '#003a00',
    border: 'rgba(255, 255, 255, 0.15)',
  },
  purple: {
    bg: '#1a0033',
    text: '#ffffff',
    accent: '#b10dc9',
    sidebar: '#120024',
    card: '#240047',
    border: 'rgba(255, 255, 255, 0.15)',
  },
  gold: {
    bg: '#1a1a00',
    text: '#ffffff',
    accent: '#ffdc00',
    sidebar: '#121200',
    card: '#242400',
    border: 'rgba(255, 255, 255, 0.15)',
  }
};

type ThemeContextType = {
  theme: Theme;
  setThemeByName: (name: string) => void;
  currentThemeName: string;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentThemeName, setCurrentThemeName] = useState('default');
  const theme = themes[currentThemeName] || themes.default;

  const setThemeByName = (name: string) => {
    setCurrentThemeName(name);
    localStorage.setItem('pos-theme', name);
  };

  useEffect(() => {
    const saved = localStorage.getItem('pos-theme');
    if (saved && themes[saved]) {
      setCurrentThemeName(saved);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--bg', theme.bg);
    root.style.setProperty('--text', theme.text);
    root.style.setProperty('--accent', theme.accent);
    root.style.setProperty('--sidebar', theme.sidebar);
    root.style.setProperty('--card', theme.card);
    root.style.setProperty('--border', theme.border);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setThemeByName, currentThemeName }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
};
