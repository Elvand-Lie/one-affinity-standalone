import {
    validateDDMMYYYY,
    parseDDMMYYYYToISO,
    formatToDDMMYYYYDisplay,
    isoToDDMMYYYY,
    isLeapYear,
    getDaysInMonth,
} from '../date-utils';

describe('date-utils', () => {
    describe('isLeapYear', () => {
        it('identifies leap years correctly', () => {
            expect(isLeapYear(2024)).toBe(true);
            expect(isLeapYear(2000)).toBe(true);
            expect(isLeapYear(2020)).toBe(true);
            expect(isLeapYear(2023)).toBe(false);
            expect(isLeapYear(1900)).toBe(false);
            expect(isLeapYear(2100)).toBe(false);
        });
    });

    describe('getDaysInMonth', () => {
        it('returns correct days for February in leap vs non-leap years', () => {
            expect(getDaysInMonth(2024, 2)).toBe(29);
            expect(getDaysInMonth(2023, 2)).toBe(28);
        });

        it('returns correct days for 30 and 31 day months', () => {
            expect(getDaysInMonth(2023, 1)).toBe(31);
            expect(getDaysInMonth(2023, 4)).toBe(30);
            expect(getDaysInMonth(2023, 12)).toBe(31);
        });
    });

    describe('validateDDMMYYYY', () => {
        const refDate = new Date(2026, 7, 17); // Aug 17, 2026

        it('validates a valid 8-digit date', () => {
            const res = validateDDMMYYYY('15031985', refDate);
            expect(res.isValid).toBe(true);
            expect(res.isoDate).toBe('1985-03-15');
            expect(res.error).toBeUndefined();
        });

        it('accepts slash-separated formatted input', () => {
            const res = validateDDMMYYYY('15/03/1985', refDate);
            expect(res.isValid).toBe(true);
            expect(res.isoDate).toBe('1985-03-15');
        });

        it('accepts hyphen-separated formatted input', () => {
            const res = validateDDMMYYYY('22-07-1990', refDate);
            expect(res.isValid).toBe(true);
            expect(res.isoDate).toBe('1990-07-22');
        });

        it('accepts leap year date (29 Feb in leap year)', () => {
            const res = validateDDMMYYYY('29022024', refDate);
            expect(res.isValid).toBe(true);
            expect(res.isoDate).toBe('2024-02-29');
        });

        it('rejects 29 Feb in non-leap year', () => {
            const res = validateDDMMYYYY('29022023', refDate);
            expect(res.isValid).toBe(false);
            expect(res.error).toContain('not a leap year');
        });

        it('rejects day 31 in a 30-day month', () => {
            const res = validateDDMMYYYY('31041990', refDate);
            expect(res.isValid).toBe(false);
            expect(res.error).toContain('Day must be between 01 and 30');
        });

        it('rejects month > 12', () => {
            const res = validateDDMMYYYY('15131990', refDate);
            expect(res.isValid).toBe(false);
            expect(res.error).toContain('Month must be between 01 and 12');
        });

        it('rejects month < 1', () => {
            const res = validateDDMMYYYY('15001990', refDate);
            expect(res.isValid).toBe(false);
            expect(res.error).toContain('Month must be between 01 and 12');
        });

        it('rejects day 00', () => {
            const res = validateDDMMYYYY('00051990', refDate);
            expect(res.isValid).toBe(false);
            expect(res.error).toContain('Day must be between 01 and 31');
        });

        it('rejects incomplete input', () => {
            const res = validateDDMMYYYY('1503', refDate);
            expect(res.isValid).toBe(false);
            expect(res.error).toContain('8-digit date');
        });

        it('rejects future dates', () => {
            const res = validateDDMMYYYY('18082026', refDate); // 1 day after refDate
            expect(res.isValid).toBe(false);
            expect(res.error).toContain('future');
        });

        it('rejects future years', () => {
            const res = validateDDMMYYYY('15032030', refDate);
            expect(res.isValid).toBe(false);
            expect(res.error).toContain('future');
        });

        it('rejects years before 1900', () => {
            const res = validateDDMMYYYY('15031885', refDate);
            expect(res.isValid).toBe(false);
            expect(res.error).toContain('1900');
        });
    });

    describe('formatToDDMMYYYYDisplay & isoToDDMMYYYY', () => {
        it('formats ISO to DD/MM/YYYY', () => {
            expect(formatToDDMMYYYYDisplay('1985-03-15')).toBe('15/03/1985');
        });

        it('formats raw digits to DD/MM/YYYY', () => {
            expect(formatToDDMMYYYYDisplay('15031985')).toBe('15/03/1985');
            expect(formatToDDMMYYYYDisplay('1503')).toBe('15/03');
            expect(formatToDDMMYYYYDisplay('15')).toBe('15');
        });

        it('converts ISO to raw DDMMYYYY', () => {
            expect(isoToDDMMYYYY('1985-03-15')).toBe('15031985');
            expect(isoToDDMMYYYY('')).toBe('');
        });

        it('parses valid DDMMYYYY to ISO', () => {
            expect(parseDDMMYYYYToISO('15031985')).toBe('1985-03-15');
            expect(parseDDMMYYYYToISO('invalid')).toBe('');
        });
    });
});
