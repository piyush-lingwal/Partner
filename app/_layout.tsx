/**
 * Root Layout — top-level Expo Router `<Stack>` with global providers.
 *
 * Provider hierarchy (outermost → innermost):
 *   ErrorBoundary → GestureHandler → SafeArea → ReactQuery → Auth → Cart → Toast
 *
 * The layout gates rendering on `useFonts()` — the splash screen stays
 * visible until Inter variants finish loading. On web only, `console.error`
 * is monkey-patched to suppress Expo's "Unable to activate keep awake"
 * noise that fires on every hot-reload.
 *
 * All child routes inherit `headerShown: false` so each tab group or
 * screen controls its own chrome.
 */

import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform } from 'react-native';
import { useFonts } from 'expo-font';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AuthProvider } from '../context/AuthContext';
import { CartProvider } from '../context/CartContext';
import { ToastProvider } from '../context/ToastContext';
import { LanguageProvider } from '../context/LanguageContext';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '../components/ErrorBoundary';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
});

SplashScreen.preventAutoHideAsync();

// Suppress keep-awake errors on web platform
if (Platform.OS === 'web') {
  const originalConsoleError = console.error;
  console.error = (...args: any[]) => {
    const errorMessage = args[0]?.toString() || '';
    if (errorMessage.includes('Unable to activate keep awake')) {
      return;
    }
    originalConsoleError(...args);
  };

  // Handle unhandled promise rejections
  if (typeof window !== 'undefined') {
    window.addEventListener('unhandledrejection', (event) => {
      const errorMessage = event.reason?.message || event.reason?.toString() || '';
      if (errorMessage.includes('Unable to activate keep awake')) {
        event.preventDefault();
      }
    });
  }
}

export default function RootLayout() {
  useFrameworkReady();

  const [fontsLoaded, fontError] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-Medium': Inter_500Medium,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <ToastProvider>
            <LanguageProvider>
              <QueryClientProvider client={queryClient}>
                <AuthProvider>
                  <CartProvider>
                    <Stack screenOptions={{ headerShown: false }}>
                      <Stack.Screen name="index" />
                      <Stack.Screen name="welcome" />
                      <Stack.Screen name="onboarding" />
                      <Stack.Screen name="auth" />
                      <Stack.Screen name="(pharmacy)" />
                      <Stack.Screen name="(distributor)" />
                      <Stack.Screen name="privacy" />
                      <Stack.Screen name="terms" />
                      <Stack.Screen name="help" />
                      <Stack.Screen name="about" />
                      <Stack.Screen name="+not-found" />
                    </Stack>
                    <StatusBar style="dark" />
                  </CartProvider>
                </AuthProvider>
              </QueryClientProvider>
            </LanguageProvider>
          </ToastProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
