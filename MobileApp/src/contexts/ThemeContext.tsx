import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Appearance, ColorSchemeName } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ThemeColors {
  // Background colors
  background: string;
  surface: string;
  card: string;
  header: string;
  
  // Text colors
  text: string;
  textSecondary: string;
  textInverse: string;
  
  // Primary colors
  primary: string;
  primaryLight: string;
  primaryDark: string;
  
  // Accent colors
  accent: string;
  success: string;
  warning: string;
  error: string;
  
  // Border and divider colors
  border: string;
  divider: string;
  
  // Category colors (maintain accessibility)
  categoryBackground: string;
  distanceBadge: string;
  distanceBadgeText: string;
  
  // Input colors
  inputBackground: string;
  inputBorder: string;
  placeholder: string;
}

export const lightTheme: ThemeColors = {
  // Background colors - Original light theme
  background: '#F8FAFC',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  header: '#1976D2',
  
  // Text colors
  text: '#1F2937',
  textSecondary: '#6B7280',
  textInverse: '#FFFFFF',
  
  // Primary colors
  primary: '#1976D2',
  primaryLight: '#3B82F6',
  primaryDark: '#1565C0',
  
  // Accent colors
  accent: '#7C3AED',
  success: '#059669',
  warning: '#D97706',
  error: '#DC2626',
  
  // Border and divider colors
  border: '#E5E7EB',
  divider: '#F3F4F6',
  
  // Category colors
  categoryBackground: '#F3F4F6',
  distanceBadge: '#D1FAE5',
  distanceBadgeText: '#059669',
  
  // Input colors
  inputBackground: '#FFFFFF',
  inputBorder: '#D1D5DB',
  placeholder: '#9CA3AF',
};

export const darkTheme: ThemeColors = {
  // Background colors - Professional dark theme
  background: '#000000',
  surface: '#1A1A1A',
  card: '#262626',
  header: '#1E1E1E',
  
  // Text colors - High contrast for accessibility
  text: '#FFFFFF',
  textSecondary: '#FFFFFF',
  textInverse: '#FFFFFF',
  
  // Primary colors - Material Design blue
  primary: '#2196F3',
  primaryLight: '#42A5F5',
  primaryDark: '#1976D2',
  
  // Accent colors - Vibrant but professional
  accent: '#BB86FC',
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  
  // Border and divider colors - Cool accent colors
  border: '#6366F1',
  divider: '#444444',
  
  // Category colors - Enhanced visibility
  categoryBackground: '#333333',
  distanceBadge: '#1B5E20',
  distanceBadgeText: '#4CAF50',
  
  // Input colors - Professional appearance with cool borders
  inputBackground: '#262626',
  inputBorder: '#8B5CF6',
  placeholder: '#D1D5DB',
};

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: ThemeColors;
  themeMode: ThemeMode;
  isDark: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const THEME_STORAGE_KEY = '@app_theme_mode';

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [themeMode, setThemeModeState] = useState<ThemeMode>('dark');
  const [systemColorScheme, setSystemColorScheme] = useState<ColorSchemeName>(
    Appearance.getColorScheme()
  );

  // Determine if we should use dark theme
  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemColorScheme === 'dark');
  const theme = isDark ? darkTheme : lightTheme;

  // Load saved theme preference
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (savedTheme && ['light', 'dark', 'system'].includes(savedTheme)) {
          setThemeModeState(savedTheme as ThemeMode);
        }
      } catch (error) {
        console.error('Error loading theme preference:', error);
      }
    };

    loadTheme();
  }, []);

  // Listen to system theme changes
  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemColorScheme(colorScheme);
    });

    return () => subscription?.remove();
  }, []);

  // Save theme preference
  const setThemeMode = async (mode: ThemeMode) => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
      setThemeModeState(mode);
    } catch (error) {
      console.error('Error saving theme preference:', error);
      setThemeModeState(mode); // Still update state even if saving fails
    }
  };

  const toggleTheme = () => {
    const newMode = isDark ? 'light' : 'dark';
    setThemeMode(newMode);
  };

  const contextValue: ThemeContextType = {
    theme,
    themeMode,
    isDark,
    setThemeMode,
    toggleTheme,
  };

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useAppTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within a ThemeProvider');
  }
  return context;
};