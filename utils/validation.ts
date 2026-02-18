/**
 * Validation utility functions for production-ready input validation
 */

/**
 * Check if a string is a valid UUID v4
 */
export function isValidUUID(value: string | null | undefined): boolean {
    if (!value) return false;
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(value);
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate Indian phone number (10 digits starting with 6-9)
 */
export function isValidPhone(phone: string): boolean {
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone);
}

/**
 * Validate GST number format
 */
export function isValidGST(gst: string): boolean {
    const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return gstRegex.test(gst);
}

/**
 * Sanitize search input for SQL ILIKE queries
 * Prevents SQL injection and PostgREST operator exploitation
 */
export function sanitizeLikeInput(input: string): string {
    return input
        .replace(/[%_\\]/g, '\\$&')    // Escape LIKE wildcards
        .replace(/[.,()]/g, '')         // Remove PostgREST operators
        .trim();
}

/**
 * Validate required string field
 */
export function isNonEmptyString(value: string | null | undefined): boolean {
    return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Validate partner ID format (D or P followed by 8 alphanumeric chars)
 */
export function isValidPartnerId(partnerId: string): boolean {
    const partnerIdRegex = /^[DP][A-Z0-9]{8}$/;
    return partnerIdRegex.test(partnerId);
}

/**
 * Validate order number format
 */
export function isValidOrderNumber(orderNumber: string): boolean {
    const orderNumberRegex = /^CS-\d{4}-[A-Z0-9]+$/;
    return orderNumberRegex.test(orderNumber);
}
