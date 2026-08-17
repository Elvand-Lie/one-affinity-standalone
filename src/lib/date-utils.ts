/**
 * Date utilities for manual DDMMYYYY entry, validation, and ISO conversion.
 * Stored database format is always YYYY-MM-DD.
 */

export interface DateValidationResult {
    isValid: boolean;
    error?: string;
    isoDate?: string; // YYYY-MM-DD when valid
}

/**
 * Checks whether a given year is a leap year.
 */
export function isLeapYear(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Returns the maximum number of days in a given month of a given year.
 * month is 1-indexed (1 = Jan, 12 = Dec).
 */
export function getDaysInMonth(year: number, month: number): number {
    if (month < 1 || month > 12) return 0;
    const daysPerMonth = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    return daysPerMonth[month - 1];
}

/**
 * Normalizes input string by stripping all non-digits.
 * e.g. "15/03/1985" -> "15031985", "15-03-1985" -> "15031985"
 */
export function normalizeDateDigits(input: string): string {
    return (input || '').replace(/\D/g, '');
}

/**
 * Formats a raw digit string or ISO date into visual DD/MM/YYYY format.
 */
export function formatToDDMMYYYYDisplay(value: string): string {
    if (!value) return '';
    // If it's already an ISO date YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const [y, m, d] = value.split('-');
        return `${d}/${m}/${y}`;
    }
    const digits = normalizeDateDigits(value).slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

/**
 * Converts ISO YYYY-MM-DD string to raw 8-digit DDMMYYYY string.
 */
export function isoToDDMMYYYY(isoDate: string): string {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
    const [y, m, d] = isoDate.split('-');
    return `${d}${m}${y}`;
}

/**
 * Validates manual DDMMYYYY entry.
 * Accepts 8 digits ("15031985") or formatted ("15/03/1985", "15-03-1985").
 * Checks:
 * - 8 digits present
 * - Real calendar dates (including leap years)
 * - Future dates rejected
 * - Unreasonable birth years (< 1900) rejected
 */
export function validateDDMMYYYY(input: string, referenceDate: Date = new Date()): DateValidationResult {
    const digits = normalizeDateDigits(input);

    if (digits.length === 0) {
        return { isValid: false, error: 'Date of birth is required.' };
    }

    if (digits.length !== 8) {
        return { isValid: false, error: 'Please enter a complete 8-digit date (DDMMYYYY).' };
    }

    const day = parseInt(digits.slice(0, 2), 10);
    const month = parseInt(digits.slice(2, 4), 10);
    const year = parseInt(digits.slice(4, 8), 10);

    const minYear = 1900;
    const currentYear = referenceDate.getFullYear();

    if (year < minYear) {
        return { isValid: false, error: `Birth year cannot be earlier than ${minYear}.` };
    }

    if (year > currentYear) {
        return { isValid: false, error: 'Date of birth cannot be in the future.' };
    }

    if (month < 1 || month > 12) {
        return { isValid: false, error: 'Month must be between 01 and 12.' };
    }

    const maxDays = getDaysInMonth(year, month);
    if (day < 1 || day > maxDays) {
        if (month === 2 && day === 29 && !isLeapYear(year)) {
            return { isValid: false, error: `${year} is not a leap year (February has 28 days).` };
        }
        return { isValid: false, error: `Day must be between 01 and ${maxDays} for month ${String(month).padStart(2, '0')}.` };
    }

    const inputDate = new Date(year, month - 1, day);
    const today = new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate());

    if (inputDate > today) {
        return { isValid: false, error: 'Date of birth cannot be in the future.' };
    }

    const pad = (n: number) => String(n).padStart(2, '0');
    const isoDate = `${year}-${pad(month)}-${pad(day)}`;

    return {
        isValid: true,
        isoDate,
    };
}

/**
 * Parses DDMMYYYY input to ISO YYYY-MM-DD string, or returns empty string if invalid.
 */
export function parseDDMMYYYYToISO(input: string): string {
    const result = validateDDMMYYYY(input);
    return result.isValid && result.isoDate ? result.isoDate : '';
}
