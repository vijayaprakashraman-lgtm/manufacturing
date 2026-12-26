/**
 * Villzone ERP - Centralized Backend Validation Middleware
 */

// Indian Mobile Number Validation Regex: 10 digits starting with 6, 7, 8, 9
const MOBILE_REGEX = /^[6-9][0-9]{9}$/;

// Email Syntax Regex
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Indian PIN Code Regex: 6 digits, non-zero start
const PIN_REGEX = /^[1-9][0-9]{5}$/;

// Indian GSTIN Regex: 15 characters uppercase
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

// Indian PAN Regex: 10 characters uppercase
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

// Indian IFSC Regex: 11 characters
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;

// Person Name Regex: 2-100 characters, letters, spaces, hyphens, apostrophes
const PERSON_NAME_REGEX = /^[a-zA-Z\s'\-\.\u0900-\u097F]{2,100}$/;

const validateMobileNumber = (mobile) => {
  if (!mobile) return { isValid: false, message: 'Mobile number is required' };
  const str = String(mobile).trim();
  if (str.length !== 10) return { isValid: false, message: 'Mobile number must contain exactly 10 digits' };
  if (!MOBILE_REGEX.test(str)) return { isValid: false, message: 'Enter a valid Indian mobile number starting with 6, 7, 8, or 9' };
  return { isValid: true, value: str };
};

const validateEmailAddress = (email) => {
  if (!email) return { isValid: false, message: 'Email address is required' };
  const str = String(email).trim().toLowerCase();
  if (!EMAIL_REGEX.test(str)) return { isValid: false, message: 'Enter a valid email address' };
  return { isValid: true, value: str };
};

const validatePersonName = (name, fieldName = 'Name') => {
  if (!name) return { isValid: false, message: `${fieldName} is required` };
  const str = String(name).trim();
  if (!PERSON_NAME_REGEX.test(str)) return { isValid: false, message: `${fieldName} must be 2-100 characters long and contain only letters and spaces` };
  return { isValid: true, value: str };
};

const validatePinCode = (pin) => {
  if (!pin) return { isValid: false, message: 'PIN code is required' };
  const str = String(pin).trim();
  if (!PIN_REGEX.test(str)) return { isValid: false, message: 'Enter a valid 6-digit PIN code (cannot start with 0)' };
  return { isValid: true, value: str };
};

const validateGSTIN = (gstin) => {
  if (!gstin) return { isValid: true };
  const str = String(gstin).trim().toUpperCase();
  if (!GSTIN_REGEX.test(str)) return { isValid: false, message: 'Enter a valid 15-character Indian GSTIN' };
  return { isValid: true, value: str };
};

const validatePAN = (pan) => {
  if (!pan) return { isValid: true };
  const str = String(pan).trim().toUpperCase();
  if (!PAN_REGEX.test(str)) return { isValid: false, message: 'Enter a valid 10-character PAN number' };
  return { isValid: true, value: str };
};

const validateIFSC = (ifsc) => {
  if (!ifsc) return { isValid: true };
  const str = String(ifsc).trim().toUpperCase();
  if (!IFSC_REGEX.test(str)) return { isValid: false, message: 'Enter a valid 11-character IFSC code' };
  return { isValid: true, value: str };
};

const validateNumeric = (val, fieldName = 'Value', opts = {}) => {
  if (val === undefined || val === null || String(val).trim() === '') {
    return { isValid: false, message: `${fieldName} is required` };
  }
  const num = Number(val);
  if (isNaN(num) || !isFinite(num)) return { isValid: false, message: `${fieldName} must be a valid number` };
  if (opts.allowZero === false && num === 0) return { isValid: false, message: `${fieldName} must be greater than zero` };
  if (num < 0) return { isValid: false, message: `${fieldName} cannot be negative` };
  if (opts.min !== undefined && num < opts.min) return { isValid: false, message: `${fieldName} cannot be less than ${opts.min}` };
  if (opts.max !== undefined && num > opts.max) return { isValid: false, message: `${fieldName} cannot exceed ${opts.max}` };
  return { isValid: true, value: num };
};

module.exports = {
  validateMobileNumber,
  validateEmailAddress,
  validatePersonName,
  validatePinCode,
  validateGSTIN,
  validatePAN,
  validateIFSC,
  validateNumeric,
};
