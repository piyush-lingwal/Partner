/**
 * Auth API — sign-in/sign-up via OTP or email/password, logout.
 *
 * Split from the monolithic api.ts for better maintainability.
 */

import { supabase } from './supabase';
import { User, UserRole } from './types';
import { toAppUser } from './profileMapper';
import { logger } from '../utils/logger';

export const authApi = {
    /** Send a 6-digit OTP to an Indian phone number (+91 prefix is auto-added). */
    sendOTP: async (phone: string): Promise<{ success: boolean; message: string }> => {
        if (phone.length !== 10) {
            return { success: false, message: 'Invalid phone number. Please enter 10 digits.' };
        }

        try {
            const { error } = await supabase.auth.signInWithOtp({
                phone: `+91${phone}`
            });

            if (error) {
                console.error('OTP Error:', error);
                return { success: false, message: error.message };
            }
            return { success: true, message: 'OTP sent successfully' };
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Failed to send OTP';
            logger.error('OTP Exception:', error);
            return { success: false, message };
        }
    },

    /** Verify the OTP code and fetch the user's profile on success. */
    verifyOTP: async (phone: string, otp: string): Promise<{ success: boolean; user?: User; message: string }> => {
        if (otp.length !== 6) {
            return { success: false, message: 'Invalid OTP. Please enter 6 digits.' };
        }

        try {
            const { data, error } = await supabase.auth.verifyOtp({
                phone: `+91${phone}`,
                token: otp,
                type: 'sms',
            });

            if (error) {
                console.error('Verify OTP Error:', error);
                return { success: false, message: error.message };
            }

            // Fetch user profile
            if (data.user) {
                const { data: profile, error: profileError } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', data.user.id)
                    .single();

                if (profileError) {
                    console.error('Profile fetch error:', profileError);
                }

                return {
                    success: true,
                    user: toAppUser(profile),
                    message: 'Login successful'
                };
            }

            return { success: true, message: 'Login successful' };
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Verification failed';
            logger.error('Verify OTP Exception:', error);
            return { success: false, message };
        }
    },

    /** Email + password login. Fetches the profile row on success. */
    signInWithEmail: async (email: string, password: string): Promise<{ success: boolean; user?: User; message: string }> => {
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                return { success: false, message: error.message };
            }

            if (data.user) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', data.user.id)
                    .single();

                return {
                    success: true,
                    user: toAppUser(profile),
                    message: 'Login successful'
                };
            }

            return { success: true, message: 'Login successful' };
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Login failed';
            return { success: false, message };
        }
    },

    /**
     * Email + password sign-up. The Supabase database trigger auto-creates the
     * `profiles` row — no client-side insert needed. After sign-up, we fetch
     * the newly created profile.
     */
    signUpWithEmail: async (
        email: string,
        password: string,
        role: UserRole,
        name: string,
        phone: string
    ): Promise<{ success: boolean; user?: User; message: string }> => {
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
                return { success: false, message: error.message };
            }

            // Profile is auto-created by trigger — no need to generate coupon code client-side
            if (data.user) {
                // Wait a moment for the trigger to create the profile, then fetch it
                const { data: profile, error: profileError } = await supabase
                    .from('profiles')
                    .select('*')
                    .eq('id', data.user.id)
                    .single();

                if (profileError) {
                    logger.error('Profile fetch after signup error:', profileError);
                }

                return {
                    success: true,
                    user: profile as unknown as User,
                    message: 'Account created successfully'
                };
            }

            return { success: true, message: 'Account created successfully' };
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : 'Sign up failed';
            return { success: false, message };
        }
    },

    logout: async (): Promise<{ success: boolean }> => {
        try {
            await supabase.auth.signOut();
            return { success: true };
        } catch (error) {
            console.error('Logout error:', error);
            return { success: false };
        }
    },
};
