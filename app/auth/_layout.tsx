/**
 * AuthLayout — Stack navigator for authentication flows.
 *
 * Routes: Login, Role Select, SignUp (deprecated/split), Pharmacy Signup, Distributor Signup, OTP.
 * All screens have `headerShown: false` as they implement custom headers.
 */

import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="role-select" />
      <Stack.Screen name="pharmacy-signup" />
      <Stack.Screen name="distributor-signup" />
      <Stack.Screen name="otp" />
    </Stack>
  );
}
