/**
 * Relationship API — Pharmacy ↔ Distributor Linking
 *
 * Manages the many-to-one relationship where a pharmacy is linked to a
 * distributor via the `linked_distributor_id` field on profiles and a
 * history trail in the `pharmacy_distributor_links` table.
 *
 * Key flows:
 * - Pharmacy links to a distributor by entering their coupon code during signup
 * - Distributor earns 50 EcoCoins on the FIRST time a specific pharmacy links
 * - Either party can unlink; the link history is preserved for auditing
 * - A pharmacy can switch distributors — the old link is marked 'inactive'
 *
 * Source of truth: `profiles.linked_distributor_id` (not the links table).
 * The `pharmacy_distributor_links` table is supplementary for history/rewards.
 */

import { supabase } from './supabase';
import { User } from './types';
import { toAppUser } from './profileMapper';
import { logger } from '../utils/logger';

// ─── Types ───────────────────────────────────────────────────────────────────

/** A record from the `pharmacy_distributor_links` table with optional pharmacy details. */
export interface PharmacyLink {
    id: string;
    pharmacyId: string;
    distributorId: string;
    linkedAt: string;
    unlinkedAt?: string;
    status: 'active' | 'inactive';
    pharmacy?: User;                   // Populated when queried with a join
}

/** Lightweight distributor info used in linking UI. */
export interface DistributorInfo {
    id: string;
    name: string;
    partnerId: string;
    phone?: string;
    email: string;
    address?: string;
    city?: string;
    state?: string;
}

// ─── Query Functions ─────────────────────────────────────────────────────────

/**
 * Get all pharmacies currently linked to a distributor.
 * Used by the distributor's "My Pharmacies" screen.
 */
export async function getLinkedPharmacies(distributorId: string): Promise<User[]> {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('linked_distributor_id', distributorId)
        .eq('role', 'pharmacy');

    if (error) {
        logger.error('Error fetching linked pharmacies', error);
        throw error;
    }

    return data.map(toAppUser);
}

/**
 * Get the distributor a pharmacy is currently linked to.
 * Returns null if the pharmacy has no link (orders go to admin instead).
 */
export async function getLinkedDistributor(pharmacyId: string): Promise<DistributorInfo | null> {
    // Step 1: Get the pharmacy's linked_distributor_id
    const { data: pharmacy, error: pharmacyError } = await supabase
        .from('profiles')
        .select('linked_distributor_id')
        .eq('id', pharmacyId)
        .single();

    if (pharmacyError || !pharmacy?.linked_distributor_id) {
        return null;
    }

    // Step 2: Fetch the distributor's display info
    const { data: distributor, error: distributorError } = await supabase
        .from('profiles')
        .select('id, name, partner_id, phone, email, address, city, state')
        .eq('id', pharmacy.linked_distributor_id)
        .single();

    if (distributorError || !distributor) {
        return null;
    }

    return {
        id: distributor.id,
        name: distributor.name,
        partnerId: distributor.partner_id,
        phone: distributor.phone,
        email: distributor.email,
        address: distributor.address,
        city: distributor.city,
        state: distributor.state,
    };
}

// ─── Linking Functions ───────────────────────────────────────────────────────

/**
 * Validate a coupon code and return the matching distributor's info.
 * Uses case-insensitive matching after trimming whitespace.
 * Returns null if no distributor has this code.
 */
export async function validateDistributorId(couponCode: string): Promise<DistributorInfo | null> {
    logger.info(`Searching for distributor with Coupon Code: ${couponCode}`);

    const { data, error } = await supabase
        .from('profiles')
        .select('id, name, partner_id, coupon_code, phone, email, address, city, state')
        .eq('coupon_code', couponCode.trim().toUpperCase())
        .eq('role', 'distributor')
        .maybeSingle();

    if (error) {
        logger.error('Error searching for distributor', error);
        return null;
    }

    if (!data) {
        logger.info(`No distributor found with Coupon Code: ${couponCode}`);
        return null;
    }

    logger.info(`Found distributor: ${data.name}, Coupon: ${data.coupon_code}`);

    return {
        id: data.id,
        name: data.name,
        partnerId: data.partner_id,
        phone: data.phone,
        email: data.email,
        address: data.address,
        city: data.city,
        state: data.state,
    };
}

/**
 * Link a pharmacy to a distributor using the distributor's coupon code.
 *
 * Steps:
 * 1. Validate the coupon code → get distributor ID
 * 2. If already linked to THIS distributor → no-op (idempotent)
 * 3. If linked to a DIFFERENT distributor → mark old link as inactive
 * 4. Update `profiles.linked_distributor_id` (source of truth)
 * 5. Insert a record in `pharmacy_distributor_links` (history)
 * 6. If this pharmacy has NEVER been linked to this distributor before,
 *    award 50 EcoCoins to the distributor (referral reward).
 *
 * Note: The link record + eco-coin award is non-blocking — the profile update
 * is the critical operation. If the link record fails, the user is still linked.
 */
export async function linkToDistributor(
    pharmacyId: string,
    distributorCouponCode: string
): Promise<void> {
    // Validate the coupon code
    const distributor = await validateDistributorId(distributorCouponCode);
    if (!distributor) {
        throw new Error('Invalid distributor Coupon Code');
    }

    // Check if already linked to this specific distributor (idempotent)
    const { data: existingProfile } = await supabase
        .from('profiles')
        .select('linked_distributor_id')
        .eq('id', pharmacyId)
        .single();

    if (existingProfile?.linked_distributor_id === distributor.id) {
        return; // Already linked — treat as success
    }

    // If switching distributors, mark previous link as inactive
    if (existingProfile?.linked_distributor_id) {
        await supabase
            .from('pharmacy_distributor_links')
            .update({
                status: 'inactive',
                unlinked_at: new Date().toISOString(),
            })
            .eq('pharmacy_id', pharmacyId)
            .eq('status', 'active');
    }

    // Update profiles (source of truth)
    const { error: updateError } = await supabase
        .from('profiles')
        .update({ linked_distributor_id: distributor.id })
        .eq('id', pharmacyId);

    if (updateError) {
        throw updateError;
    }

    // Check if this pharmacy has EVER been linked to this distributor before
    const { count } = await supabase
        .from('pharmacy_distributor_links')
        .select('*', { count: 'exact', head: true })
        .eq('pharmacy_id', pharmacyId)
        .eq('distributor_id', distributor.id);

    const isFirstTimeLink = count === 0;

    // Create history record + award coins (non-blocking — profile update above is the critical path)
    try {
        await supabase
            .from('pharmacy_distributor_links')
            .insert({
                pharmacy_id: pharmacyId,
                distributor_id: distributor.id,
                status: 'active',
            });

        // Award 50 EcoCoins for first-time referral links
        if (isFirstTimeLink) {
            logger.info(`First time link! Awarding 50 EcoCoins to distributor: ${distributor.id}`);
            await supabase.rpc('add_eco_coins', {
                p_user_id: distributor.id,
                p_amount: 50,
                p_description: 'Referral Reward: New Pharmacy Linked',
                p_order_id: null
            });
        }
    } catch (linkError) {
        logger.warn('Failed to create link record or award coins (non-critical)', linkError);
    }
}

// ─── Unlinking Functions ─────────────────────────────────────────────────────

/**
 * Unlink a pharmacy from its current distributor.
 * Marks the link record as inactive and clears `profiles.linked_distributor_id`.
 */
export async function unlinkFromDistributor(pharmacyId: string): Promise<void> {
    // Mark current link as inactive in history table
    const { error: linkError } = await supabase
        .from('pharmacy_distributor_links')
        .update({
            status: 'inactive',
            unlinked_at: new Date().toISOString(),
        })
        .eq('pharmacy_id', pharmacyId)
        .eq('status', 'active');

    if (linkError) {
        throw linkError;
    }

    // Clear the source-of-truth field
    const { error: updateError } = await supabase
        .from('profiles')
        .update({ linked_distributor_id: null })
        .eq('id', pharmacyId);

    if (updateError) {
        throw updateError;
    }
}

/**
 * Unlink a specific pharmacy — called by the distributor.
 * Verifies ownership before delegating to `unlinkFromDistributor()`.
 */
export async function unlinkPharmacy(
    distributorId: string,
    pharmacyId: string
): Promise<void> {
    // Verify the pharmacy is actually linked to THIS distributor
    const { data: pharmacy } = await supabase
        .from('profiles')
        .select('linked_distributor_id')
        .eq('id', pharmacyId)
        .single();

    if (pharmacy?.linked_distributor_id !== distributorId) {
        throw new Error('Pharmacy is not linked to this distributor');
    }

    await unlinkFromDistributor(pharmacyId);
}

// ─── History ─────────────────────────────────────────────────────────────────

/** Retrieve the full link/unlink history for a pharmacy. */
export async function getPharmacyLinkHistory(pharmacyId: string): Promise<PharmacyLink[]> {
    const { data, error } = await supabase
        .from('pharmacy_distributor_links')
        .select(`
      *,
      distributor:distributor_id (
        id,
        name,
        partner_id,
        phone,
        email
      )
    `)
        .eq('pharmacy_id', pharmacyId)
        .order('linked_at', { ascending: false });

    if (error) {
        throw error;
    }

    return data || [];
}

