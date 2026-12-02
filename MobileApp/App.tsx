import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider as PaperProvider, DefaultTheme, MD3DarkTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LogBox, InteractionManager } from 'react-native';
import AuthNavigator from './src/navigation/AuthNavigator';
import { AuthProvider } from './src/utils/AuthContext';
import { ThemeProvider, useAppTheme } from './src/contexts/ThemeContext';

// Disable timeout warnings in development
if (__DEV__) {
  LogBox.ignoreLogs(['Setting a timer for a long period of time']);
}

// Set longer timeout for Expo
InteractionManager.setDeadline(5000);

// Create themed Paper provider component
const ThemedPaperProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isDark, theme: appTheme } = useAppTheme();

  const paperTheme = {
    ...(isDark ? MD3DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? MD3DarkTheme.colors : DefaultTheme.colors),
      primary: appTheme.primary,
      secondary: appTheme.accent,
      surface: appTheme.surface,
      background: appTheme.background,
      error: appTheme.error,
      onSurface: appTheme.text,
      onSurfaceDisabled: appTheme.textSecondary,
      outline: appTheme.border,
      surfaceVariant: appTheme.card,
    },
  };

  return (
    <PaperProvider theme={paperTheme}>
      <StatusBar style={isDark ? "light" : "dark"} backgroundColor={appTheme.header} />
      {children}
    </PaperProvider>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ThemedPaperProvider>
          <AuthProvider>
            <AuthNavigator />
          </AuthProvider>
        </ThemedPaperProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
