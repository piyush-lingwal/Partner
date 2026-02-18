/**
 * Validation utility functions for form inputs and data validation
 */

import { VALIDATION } from '../constants/appConfig';

export interface ValidationResult {
    isValid: boolean;
    error?: string;
}

/**
 * Validate Indian phone number
 * @param phone - Phone number to validate
 * @returns Validation result
 */
export function validatePhone(phone: string): ValidationResult {
    const cleaned = phone.replace(/\D/g, '');

    if (!cleaned) {
        return { isValid: false, error: 'Phone number is required' };
    }

    if (cleaned.length !== VALIDATION.PHONE.MIN_LENGTH) {
        return { isValid: false, error: 'Phone number must be 10 digits' };
    }

    if (!VALIDATION.PHONE.PATTERN.test(cleaned)) {
        return { isValid: false, error: 'Please enter a valid Indian mobile number' };
    }

    return { isValid: true };
}

/**
 * Validate OTP code
 * @param otp - OTP code to validate
 * @returns Validation result
 */
export function validateOTP(otp: string): ValidationResult {
    if (!otp) {
        return { isValid: false, error: 'OTP is required' };
    }

    if (!VALIDATION.OTP.PATTERN.test(otp)) {
        return { isValid: false, error: 'OTP must be 6 digits' };
    }

    return { isValid: true };
}

/**
 * Validate email address
 * @param email - Email to validate
 * @returns Validation result
 */
export function validateEmail(email: string): ValidationResult {
    if (!email) {
        return { isValid: false, error: 'Email is required' };
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        return { isValid: false, error: 'Please enter a valid email address' };
    }

    return { isValid: true };
}

/**
 * Validate GST number
 * @param gst - GST number to validate
 * @returns Validation result
 */
export function validateGST(gst: string): ValidationResult {
    if (!gst) {
        return { isValid: false, error: 'GST number is required' };
    }

    const cleaned = gst.toUpperCase().replace(/\s/g, '');

    if (cleaned.length !== VALIDATION.GST.LENGTH) {
        return { isValid: false, error: 'GST number must be 15 characters' };
    }

    if (!VALIDATION.GST.PATTERN.test(cleaned)) {
        return { isValid: false, error: 'Please enter a valid GST number' };
    }

    return { isValid: true };
}

/**
 * Validate drug license number
 * @param license - License number to validate
 * @returns Validation result
 */
export function validateLicense(license: string): ValidationResult {
    if (!license) {
        return { isValid: false, error: 'License number is required' };
    }

    const cleaned = license.trim();

    if (cleaned.length < VALIDATION.LICENSE.MIN_LENGTH) {
        return { isValid: false, error: `License number must be at least ${VALIDATION.LICENSE.MIN_LENGTH} characters` };
    }

    if (cleaned.length > VALIDATION.LICENSE.MAX_LENGTH) {
        return { isValid: false, error: `License number must be less than ${VALIDATION.LICENSE.MAX_LENGTH} characters` };
    }

    return { isValid: true };
}

/**
 * Validate password strength
 * @param password - Password to validate
 * @returns Validation result
 */
export function validatePassword(password: string): ValidationResult {
    if (!password) {
        return { isValid: false, error: 'Password is required' };
    }

    if (password.length < VALIDATION.PASSWORD.MIN_LENGTH) {
        return { isValid: false, error: `Password must be at least ${VALIDATION.PASSWORD.MIN_LENGTH} characters` };
    }

    if (password.length > VALIDATION.PASSWORD.MAX_LENGTH) {
        return { isValid: false, error: 'Password is too long' };
    }

    // Check for at least one uppercase, one lowercase, one number
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);

    if (!hasUppercase || !hasLowercase || !hasNumber) {
        return {
            isValid: false,
            error: 'Password must contain at least one uppercase letter, one lowercase letter, and one number'
        };
    }

    return { isValid: true };
}

/**
 * Validate name field
 * @param name - Name to validate
 * @param fieldName - Field name for error message (default: 'Name')
 * @returns Validation result
 */
export function validateName(name: string, fieldName: string = 'Name'): ValidationResult {
    if (!name || !name.trim()) {
        return { isValid: false, error: `${fieldName} is required` };
    }

    const cleaned = name.trim();

    if (cleaned.length < VALIDATION.NAME.MIN_LENGTH) {
        return { isValid: false, error: `${fieldName} must be at least ${VALIDATION.NAME.MIN_LENGTH} characters` };
    }

    if (cleaned.length > VALIDATION.NAME.MAX_LENGTH) {
        return { isValid: false, error: `${fieldName} must be less than ${VALIDATION.NAME.MAX_LENGTH} characters` };
    }

    // Check for valid characters (letters, spaces, and common name characters)
    const namePattern = /^[a-zA-Z\s'-]+$/;
    if (!namePattern.test(cleaned)) {
        return { isValid: false, error: `${fieldName} contains invalid characters` };
    }

    return { isValid: true };
}

/**
 * Validate required field
 * @param value - Value to check
 * @param fieldName - Field name for error message
 * @returns Validation result
 */
export function validateRequired(value: string | number | undefined | null, fieldName: string): ValidationResult {
    if (value === undefined || value === null || value === '') {
        return { isValid: false, error: `${fieldName} is required` };
    }

    if (typeof value === 'string' && !value.trim()) {
        return { isValid: false, error: `${fieldName} is required` };
    }

    return { isValid: true };
}

/**
 * Validate minimum value
 * @param value - Number to validate
 * @param min - Minimum allowed value
 * @param fieldName - Field name for error message
 * @returns Validation result
 */
export function validateMin(value: number, min: number, fieldName: string): ValidationResult {
    if (value < min) {
        return { isValid: false, error: `${fieldName} must be at least ${min}` };
    }

    return { isValid: true };
}

/**
 * Validate maximum value
 * @param value - Number to validate
 * @param max - Maximum allowed value
 * @param fieldName - Field name for error message
 * @returns Validation result
 */
export function validateMax(value: number, max: number, fieldName: string): ValidationResult {
    if (value > max) {
        return { isValid: false, error: `${fieldName} must be less than ${max}` };
    }

    return { isValid: true };
}

/**
 * Combine multiple validation results
 * @param validations - Array of validation results
 * @returns Combined validation result (first error found)
 */
export function combineValidations(...validations: ValidationResult[]): ValidationResult {
    for (const validation of validations) {
        if (!validation.isValid) {
            return validation;
        }
    }

    return { isValid: true };
}
