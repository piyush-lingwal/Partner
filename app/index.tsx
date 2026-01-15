import { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';
import SplashScreen from './splash';

export default function IndexScreen() {
  const { user, isLoading, isOnboarded } = useAuth();
  const router = useRouter();
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const splashTimer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);

    return () => clearTimeout(splashTimer);
  }, []);

  useEffect(() => {
    if (isLoading || showSplash) return;

    if (!isOnboarded) {
      router.replace('/onboarding');
    } else if (!user) {
      router.replace('/welcome');
    } else {
      router.replace(user.role === 'pharmacy' ? '/(pharmacy)' : '/(distributor)');
    }
  }, [isLoading, showSplash, isOnboarded, user]);

  if (showSplash) {
    return <SplashScreen />;
  }

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color={colors.primary[500]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.primary,
  },
});
