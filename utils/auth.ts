/**
 * Authentication and authorization utility functions
 */

import { User } from '../services/types';

/**
 * Type guard: Check if user is a pharmacy
 */
export function isPharmacy(user: User | null | undefined): user is User {
    return user?.role === 'pharmacy';
}

/**
 * Type guard: Check if user is a distributor
 */
export function isDistributor(user: User | null | undefined): user is User {
    return user?.role === 'distributor';
}

/**
 * Check if user is authenticated and has a valid ID
 */
export function isAuthenticated(user: User | null | undefined): user is User {
    return !!user && !!user.id;
}

/**
 * Require authentication or throw error
 * Use this in functions that require a valid user
 */
export function requireAuth(user: User | null | undefined): asserts user is User {
    if (!isAuthenticated(user)) {
        throw new Error('User must be authenticated');
    }
}

/**
 * Get user display name with fallback
 */
export function getUserDisplayName(user: User | null | undefined): string {
    return user?.name || 'Guest';
}

/**
 * Check if user has completed profile setup
 */
export function hasCompleteProfile(user: User | null | undefined): boolean {
    if (!user) return false;

    const hasBasicInfo = !!(user.name && user.email && user.phone);

    if (user.role === 'pharmacy') {
        // Pharmacies need shop name
        return hasBasicInfo && !!user.shopName;
    } else if (user.role === 'distributor') {
        // Distributors need partner ID
        return hasBasicInfo && !!user.partnerId;
    }

    return hasBasicInfo;
}
