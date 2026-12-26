/**
 * Villzone ERP - Reusable Global Input Validation Utility
 */

export interface ValidationResult {
  isValid: boolean;
  message?: string;
}

/**
 * Indian Mobile Number Validation: Exactly 10 digits, starts with 6, 7, 8, or 9.
 */
export function validateMobile(mobile: string): ValidationResult {
  if (!mobile || !mobile.trim()) {
    return { isValid: false, message: 'Mobile number is required.' };
  }
  const cleanMobile = mobile.trim();
  const mobileRegex = /^[6-9][0-9]{9}$/;
  if (!mobileRegex.test(cleanMobile)) {
    if (cleanMobile.length !== 10) {
      return { isValid: false, message: 'Mobile number must contain exactly 10 digits.' };
    }
    return { isValid: false, message: 'Enter a valid Indian mobile number starting with 6, 7, 8, or 9.' };
  }
  return { isValid: true };
}

/**
 * Person Name Validation: 2-100 characters, letters, spaces, hyphens, apostrophes.
 */
export function validatePersonName(name: string, fieldName = 'Name'): ValidationResult {
  if (!name || !name.trim()) {
    return { isValid: false, message: `${fieldName} is required.` };
  }
  const cleanName = name.trim();
  if (cleanName.length < 2) {
    return { isValid: false, message: `${fieldName} must be at least 2 characters long.` };
  }
  if (cleanName.length > 100) {
    return { isValid: false, message: `${fieldName} cannot exceed 100 characters.` };
  }
  const nameRegex = /^[a-zA-Z\s'\-\.\u0900-\u097F]+$/;
  if (!nameRegex.test(cleanName)) {
    return { isValid: false, message: `${fieldName} contains invalid characters or numbers.` };
  }
  return { isValid: true };
}

/**
 * Business Name / Product / Supplier Name Validation: 2-150 characters, letters, digits, spaces, common symbols.
 */
export function validateBusinessName(name: string, fieldName = 'Business name'): ValidationResult {
  if (!name || !name.trim()) {
    return { isValid: false, message: `${fieldName} is required.` };
  }
  const cleanName = name.trim();
  if (cleanName.length < 2) {
    return { isValid: false, message: `${fieldName} must be at least 2 characters long.` };
  }
  if (cleanName.length > 150) {
    return { isValid: false, message: `${fieldName} cannot exceed 150 characters.` };
  }
  return { isValid: true };
}

/**
 * Email Syntax Validation & Normalization
 */
export function validateEmail(email: string): ValidationResult {
  if (!email || !email.trim()) {
    return { isValid: false, message: 'Email address is required.' };
  }
  const cleanEmail = email.trim().toLowerCase();
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(cleanEmail)) {
    return { isValid: false, message: 'Enter a valid email address.' };
  }
  return { isValid: true };
}

/**
 * Indian PIN Code Validation: Exactly 6 digits, non-zero first digit.
 */
export function validatePinCode(pin: string): ValidationResult {
  if (!pin || !pin.trim()) {
    return { isValid: false, message: 'PIN code is required.' };
  }
  const cleanPin = pin.trim();
  const pinRegex = /^[1-9][0-9]{5}$/;
  if (!pinRegex.test(cleanPin)) {
    return { isValid: false, message: 'Enter a valid 6-digit PIN code (cannot start with 0).' };
  }
  return { isValid: true };
}

/**
 * Indian GSTIN Validation: Exactly 15 characters uppercase format.
 */
export function validateGSTIN(gstin: string): ValidationResult {
  if (!gstin || !gstin.trim()) {
    return { isValid: true }; // Optional field
  }
  const cleanGstin = gstin.trim().toUpperCase();
  const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  if (!gstinRegex.test(cleanGstin)) {
    return { isValid: false, message: 'Enter a valid 15-character Indian GSTIN (e.g. 27AAAAA0000A1Z5).' };
  }
  return { isValid: true };
}

/**
 * Indian PAN Validation: Exactly 10 characters uppercase format.
 */
export function validatePAN(pan: string): ValidationResult {
  if (!pan || !pan.trim()) {
    return { isValid: true }; // Optional field
  }
  const cleanPan = pan.trim().toUpperCase();
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  if (!panRegex.test(cleanPan)) {
    return { isValid: false, message: 'Enter a valid 10-character PAN number (e.g. ABCDE1234F).' };
  }
  return { isValid: true };
}

/**
 * Indian IFSC Code Validation: Exactly 11 characters.
 */
export function validateIFSC(ifsc: string): ValidationResult {
  if (!ifsc || !ifsc.trim()) {
    return { isValid: true }; // Optional field
  }
  const cleanIfsc = ifsc.trim().toUpperCase();
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
  if (!ifscRegex.test(cleanIfsc)) {
    return { isValid: false, message: 'Enter a valid 11-character IFSC code (e.g. SBIN0001234).' };
  }
  return { isValid: true };
}

/**
 * Numeric Field Validation (Quantities, Amounts, Prices)
 */
export function validateNumeric(
  value: any,
  fieldName = 'Value',
  opts: { min?: number; max?: number; allowZero?: boolean } = {}
): ValidationResult {
  if (value === undefined || value === null || String(value).trim() === '') {
    return { isValid: false, message: `${fieldName} is required.` };
  }
  const num = Number(value);
  if (isNaN(num) || !isFinite(num)) {
    return { isValid: false, message: `${fieldName} must be a valid number.` };
  }
  const allowZero = opts.allowZero !== false;
  if (!allowZero && num === 0) {
    return { isValid: false, message: `${fieldName} must be greater than zero.` };
  }
  if (num < 0) {
    return { isValid: false, message: `${fieldName} cannot be negative.` };
  }
  if (opts.min !== undefined && num < opts.min) {
    return { isValid: false, message: `${fieldName} cannot be less than ${opts.min}.` };
  }
  if (opts.max !== undefined && num > opts.max) {
    return { isValid: false, message: `${fieldName} cannot exceed ${opts.max}.` };
  }
  return { isValid: true };
}

/**
 * Password Policy Validation: Minimum 8 characters.
 */
export function validatePassword(password: string): ValidationResult {
  if (!password || password.length < 8) {
    return { isValid: false, message: 'Password must be at least 8 characters long.' };
  }
  return { isValid: true };
}

/**
 * Date Range Validation
 */
export function validateDateRange(startDateStr: string, endDateStr: string): ValidationResult {
  if (!startDateStr || !endDateStr) return { isValid: true };
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { isValid: false, message: 'Invalid date format provided.' };
  }
  if (end < start) {
    return { isValid: false, message: 'End date cannot be prior to start date.' };
  }
  return { isValid: true };
}
