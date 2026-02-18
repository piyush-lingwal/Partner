/**
 * Authentication Context — the central auth & profile state manager.
 *
 * Responsibilities:
 * 1. Maintains the Supabase auth session and app-level User object
 * 2. Handles sign-in (email/password, OTP), signup, and logout
 * 3. Fetches the user profile from the `profiles` table on session change
 * 4. Persists user state in AsyncStorage for offline/fast-load access
 * 5. Manages a realtime notification subscription tied to the user's lifecycle
 *
 * Architecture notes:
 * - A "registration guard" (isRegisteringRef) prevents race conditions during
 *   signup: when `signalRegistrationInProgress()` is called, the SIGNED_IN
 *   event handler skips auto-fetching the profile. This lets the OTP/signup
 *   flow finish writing all profile fields + distributor linking before the
 *   context reads the profile back. Without this, stale/incomplete data would
 *   overwrite the freshly-written registration data.
 * - Realtime notification channel uses a ref (not state) to avoid stale closures
 *   in the auth state change listener.
 */

import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Session, AuthChangeEvent, RealtimeChannel } from '@supabase/supabase-js';
import { supabase, supabaseAuth, realtimeSubscriptions } from '../services/supabase';
import { User, UserRole } from '../services/types';
import { toDbUpdates } from '../services/profileMapper';
import { logger } from '../utils/logger';

// ─── Storage Keys ────────────────────────────────────────────────────────────
// Namespaced with @caresakhi_ to avoid collisions with other async-storage users.
const STORAGE_KEYS = {
  USER: '@caresakhi_user',
  ONBOARDED: '@caresakhi_onboarded',
};

// ─── Context Shape ───────────────────────────────────────────────────────────
interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isOnboarded: boolean;
  signInWithEmail: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUpWithEmail: (email: string, password: string, role: UserRole, name: string, phone: string) => Promise<{ success: boolean; error?: string }>;
  signInWithEmailOtp: (email: string) => Promise<{ success: boolean; error?: string }>;
  verifyEmailOtp: (email: string, token: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  refreshProfile: (userId?: string) => Promise<void>;
  /** Signal that registration is in progress — prevents stale profile fetches */
  signalRegistrationInProgress: () => void;
  /** Signal that registration is complete — allows normal profile fetches */
  signalRegistrationComplete: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ─── Provider Component ──────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);       // True until initial profile fetch completes
  const [isOnboarded, setIsOnboarded] = useState(false);   // Tracks if the user completed the intro slides

  // Ref for the notification Realtime channel — avoids stale closure in auth listener
  const notificationChannelRef = useRef<RealtimeChannel | null>(null);

  // Registration guard: when true, onAuthStateChange(SIGNED_IN) will NOT auto-fetch profile.
  // This prevents the race condition where the auth event fires before the OTP flow
  // finishes inserting/updating the profile row.
  const isRegisteringRef = useRef(false);

  const signalRegistrationInProgress = () => {
    isRegisteringRef.current = true;
  };

  const signalRegistrationComplete = () => {
    isRegisteringRef.current = false;
  };

  // ── Bootstrap: run once on mount ──────────────────────────────────────────
  useEffect(() => {
    // 1. Restore the existing session (if any) from Supabase's internal storage
    supabaseAuth.getSession().then(({ data, error }) => {
      if (error) {
        // Common case: refresh token expired while the app was closed
        logger.error('Session error (likely expired token)', error.message);
        setSession(null);
        setUser(null);
        AsyncStorage.removeItem(STORAGE_KEYS.USER).catch(() => { });
        setIsLoading(false);
        return;
      }
      setSession(data.session);
      if (data.session?.user) {
        fetchUserProfile(data.session.user.id);
      } else {
        setIsLoading(false);
      }
    }).catch((err) => {
      logger.error('Failed to get session', err);
      setSession(null);
      setUser(null);
      setIsLoading(false);
    });

    // 2. Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = supabaseAuth.onAuthStateChange(
      async (event, rawSession) => {
        const typedSession = rawSession as Session | null;
        logger.auth('State changed', event);
        setSession(typedSession);

        if (event === 'SIGNED_IN' && typedSession?.user) {
          // During registration, skip auto-fetch — the OTP flow will explicitly
          // call refreshProfile() after all profile updates are complete.
          if (isRegisteringRef.current) {
            logger.auth('Skipping auto-fetch during registration (will be done by OTP flow)');
          } else {
            await fetchUserProfile(typedSession.user.id);
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          await AsyncStorage.removeItem(STORAGE_KEYS.USER);
          // Tear down realtime subscription
          if (notificationChannelRef.current) {
            realtimeSubscriptions.unsubscribe(notificationChannelRef.current);
            notificationChannelRef.current = null;
          }
        } else if (event === 'TOKEN_REFRESHED' && !typedSession) {
          // Token refresh returned null session — session is irrecoverable
          logger.warn('Token refresh failed, clearing session');
          setUser(null);
          setSession(null);
          await AsyncStorage.removeItem(STORAGE_KEYS.USER);
        }
      }
    );

    // 3. Check if onboarding was already completed in a previous session
    loadOnboardingStatus();

    // Cleanup on unmount
    return () => {
      subscription.unsubscribe();
      if (notificationChannelRef.current) {
        realtimeSubscriptions.unsubscribe(notificationChannelRef.current);
        notificationChannelRef.current = null;
      }
    };
  }, []);

  /** Load onboarding completion flag from local storage. */
  const loadOnboardingStatus = async () => {
    try {
      const storedOnboarded = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDED);
      if (storedOnboarded === 'true') {
        setIsOnboarded(true);
      }
    } catch (error) {
      logger.error('Error loading onboarding status', error);
    }
  };

  /**
   * Fetch the user's profile from the `profiles` table and sync it to state + storage.
   * Also sets up a Realtime subscription for notifications (cleaned up on sign-out or unmount).
   */
  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId);

      if (error) {
        logger.error('Error fetching profile', error);
        setIsLoading(false);
        return;
      }

      if (!data || data.length === 0) {
        logger.warn('No profile found for user', userId);
        setIsLoading(false);
        return;
      }

      // Map snake_case DB columns → camelCase User interface
      const profileData = data[0];
      const userProfile: User = {
        id: profileData.id,
        name: profileData.name,
        role: profileData.role as UserRole,
        phone: profileData.phone || '',
        email: profileData.email || '',
        address: profileData.address || '',
        city: profileData.city || '',
        state: profileData.state || '',
        shopName: profileData.shop_name || '',
        partnerId: profileData.partner_id || '',
        linkedDistributorId: profileData.linked_distributor_id || '',
        gstNumber: profileData.gst_number,
        licenseNumber: profileData.license_number,
        couponCode: profileData.coupon_code || profileData.partner_id, // Fallback: partner_id doubles as coupon code
        kycStatus: profileData.kyc_status,
        ecoCoins: profileData.eco_coins || 0,
        createdAt: profileData.created_at,
      };

      setUser(userProfile);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userProfile));

      // Set up realtime notifications — tear down previous channel first to prevent duplicates
      if (notificationChannelRef.current) {
        realtimeSubscriptions.unsubscribe(notificationChannelRef.current);
        notificationChannelRef.current = null;
      }
      const channel = realtimeSubscriptions.subscribeToNotifications(
        userId,
        (payload) => {
          logger.info('New notification received', payload);
        }
      );
      notificationChannelRef.current = channel;
    } catch (error) {
      logger.error('Error fetching user profile', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Public method to re-fetch the profile.
   * Used after registration completes or after profile edits on other screens.
   */
  const refreshProfile = async (userId?: string) => {
    const id = userId || session?.user?.id;
    if (id) {
      await fetchUserProfile(id);
    }
  };

  // ── Auth Methods ──────────────────────────────────────────────────────────

  /** Standard email + password sign-in. */
  const signInWithEmail = async (email: string, password: string) => {
    try {
      const { data, error } = await supabaseAuth.signInWithPassword(email, password);
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sign in failed';
      return { success: false, error: message };
    }
  };

  /**
   * Email + password sign-up. Stores role, name, phone in auth metadata.
   * The actual `profiles` row is created in the OTP verification flow,
   * not here — Supabase only creates the auth user at this stage.
   */
  const signUpWithEmail = async (
    email: string,
    password: string,
    role: UserRole,
    name: string,
    phone: string
  ) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name,
            role,
            phone,
          },
        },
      });

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Sign up failed';
      return { success: false, error: message };
    }
  };

  /**
   * Passwordless OTP sign-in: sends a 6-digit code to the user's email.
   * `shouldCreateUser: true` means new users are auto-created on first login.
   */
  const signInWithEmailOtp = async (email: string) => {
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: email.toLowerCase().trim(),
        options: {
          shouldCreateUser: true,
        },
      });
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to send verification code';
      return { success: false, error: message };
    }
  };

  /** Verifies the OTP code. On success, Supabase fires `SIGNED_IN`. */
  const verifyEmailOtp = async (email: string, token: string) => {
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: email.toLowerCase().trim(),
        token,
        type: 'email',
      });
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Verification failed';
      return { success: false, error: message };
    }
  };

  /** Signs out and clears all local state and storage. */
  const logout = async () => {
    try {
      await supabaseAuth.signOut();
      await AsyncStorage.removeItem(STORAGE_KEYS.USER);
      setUser(null);
      setSession(null);
      logger.auth('User logged out');
    } catch (error) {
      logger.error('Error logging out', error);
      throw error;
    }
  };

  /** Marks the onboarding flow as completed (persisted across app restarts). */
  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDED, 'true');
      setIsOnboarded(true);
    } catch (error) {
      logger.error('Error saving onboarding status', error);
    }
  };

  /**
   * Updates the user's profile in Supabase and syncs the change to local state.
   * Converts camelCase keys to snake_case for the DB update.
   * Optimistically updates local state after a successful DB write.
   */
  const updateProfile = async (updates: Partial<User>) => {
    if (!user) {
      return { success: false, error: 'No user logged in' };
    }

    try {
      const dbUpdates = toDbUpdates(updates);

      const { error } = await supabase
        .from('profiles')
        .update(dbUpdates)
        .eq('id', user.id);

      if (error) {
        return { success: false, error: error.message };
      }

      // Optimistic update: merge changes into current user state
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      return { success: true };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to update profile';
      return { success: false, error: message };
    }
  };

  // ── Provider Render ───────────────────────────────────────────────────────

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isOnboarded,
        signInWithEmail,
        signUpWithEmail,
        signInWithEmailOtp,
        verifyEmailOtp,
        logout,
        completeOnboarding,
        updateProfile,
        refreshProfile,
        signalRegistrationInProgress,
        signalRegistrationComplete,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────────────

/**
 * Access the auth context. Must be called from within an `<AuthProvider>`.
 * Contains user state, auth methods, and profile management functions.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
