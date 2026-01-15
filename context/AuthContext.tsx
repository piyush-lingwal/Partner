import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Session, AuthChangeEvent } from '@supabase/supabase-js';
import { supabase, supabaseAuth, realtimeSubscriptions } from '../services/supabase';
import { User, UserRole } from '../services/types';
import { RealtimeChannel } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isOnboarded: boolean;
  signInWithEmail: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUpWithEmail: (email: string, password: string, role: UserRole, name: string, phone: string) => Promise<{ success: boolean; error?: string }>;
  signInWithOtp: (phone: string) => Promise<{ success: boolean; error?: string }>;
  verifyOtp: (phone: string, token: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<{ success: boolean; error?: string }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEYS = {
  USER: '@caresakhi_user',
  ONBOARDED: '@caresakhi_onboarded',
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [notificationChannel, setNotificationChannel] = useState<RealtimeChannel | null>(null);

  useEffect(() => {
    // Get initial session
    supabaseAuth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user) {
        fetchUserProfile(data.session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabaseAuth.onAuthStateChange(
      async (event: AuthChangeEvent, newSession: Session | null) => {
        console.log('Auth state changed:', event);
        setSession(newSession);

        if (event === 'SIGNED_IN' && newSession?.user) {
          await fetchUserProfile(newSession.user.id);
        } else if (event === 'SIGNED_OUT') {
          setUser(null);
          await AsyncStorage.removeItem(STORAGE_KEYS.USER);
          // Cleanup realtime subscriptions
          if (notificationChannel) {
            realtimeSubscriptions.unsubscribe(notificationChannel);
            setNotificationChannel(null);
          }
        }
      }
    );

    // Load onboarding status
    loadOnboardingStatus();

    return () => {
      subscription.unsubscribe();
      if (notificationChannel) {
        realtimeSubscriptions.unsubscribe(notificationChannel);
      }
    };
  }, []);

  const loadOnboardingStatus = async () => {
    try {
      const storedOnboarded = await AsyncStorage.getItem(STORAGE_KEYS.ONBOARDED);
      if (storedOnboarded === 'true') {
        setIsOnboarded(true);
      }
    } catch (error) {
      console.error('Error loading onboarding status:', error);
    }
  };

  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        setIsLoading(false);
        return;
      }

      if (data) {
        const userProfile: User = {
          id: data.id,
          name: data.name,
          role: data.role as UserRole,
          phone: data.phone || '',
          email: data.email || '',
          address: data.address || '',
          city: data.city || '',
          gst_number: data.gst_number,
          license_number: data.license_number,
          coupon_code: data.coupon_code,
          kyc_status: data.kyc_status,
          eco_coins: data.eco_coins || 0,
          created_at: data.created_at,
        };
        setUser(userProfile);
        await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(userProfile));

        // Setup realtime notifications subscription
        const channel = realtimeSubscriptions.subscribeToNotifications(
          userId,
          (payload) => {
            console.log('New notification:', payload);
            // Trigger notification refresh in app
          }
        );
        setNotificationChannel(channel);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (session?.user) {
      await fetchUserProfile(session.user.id);
    }
  };

  const signInWithEmail = async (email: string, password: string) => {
    try {
      const { data, error } = await supabaseAuth.signInWithPassword(email, password);
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Sign in failed' };
    }
  };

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

      // Update profile with additional info
      if (data.user) {
        const couponCode = role === 'distributor'
          ? `CARE${Math.random().toString(36).substring(2, 8).toUpperCase()}`
          : null;

        const { error: profileError } = await supabase
          .from('profiles')
          .update({
            name,
            phone,
            role,
            kyc_status: role === 'distributor' ? 'pending' : null,
            coupon_code: couponCode,
          })
          .eq('id', data.user.id);

        if (profileError) {
          console.error('Error updating profile:', profileError);
        }
      }

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Sign up failed' };
    }
  };

  const signInWithOtp = async (phone: string) => {
    try {
      const { error } = await supabaseAuth.signInWithOtp(phone);
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Failed to send OTP' };
    }
  };

  const verifyOtp = async (phone: string, token: string) => {
    try {
      const { data, error } = await supabaseAuth.verifyOtp(phone, token);
      if (error) {
        return { success: false, error: error.message };
      }
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'OTP verification failed' };
    }
  };

  const logout = async () => {
    try {
      await supabaseAuth.signOut();
      await AsyncStorage.removeItem(STORAGE_KEYS.USER);
      setUser(null);
      setSession(null);
    } catch (error) {
      console.error('Error logging out:', error);
      throw error;
    }
  };

  const completeOnboarding = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDED, 'true');
      setIsOnboarded(true);
    } catch (error) {
      console.error('Error saving onboarding status:', error);
    }
  };

  const updateProfile = async (updates: Partial<User>) => {
    if (!user) {
      return { success: false, error: 'No user logged in' };
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id);

      if (error) {
        return { success: false, error: error.message };
      }

      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(updatedUser));
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message || 'Failed to update profile' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isOnboarded,
        signInWithEmail,
        signUpWithEmail,
        signInWithOtp,
        verifyOtp,
        logout,
        completeOnboarding,
        updateProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
