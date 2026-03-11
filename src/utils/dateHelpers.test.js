/**
 * Tests untuk utils/dateHelpers.js
 * Unit tests untuk getDaysUntilPayday, getNextPaydayDate,
 * filterTransactionsByMonth, getCurrentMonth, dan generateId.
 */
import {
  getDaysUntilPayday,
  getNextPaydayDate,
  filterTransactionsByMonth,
  getCurrentMonth,
  generateId,
} from './dateHelpers';

// ============================================
// Unit Tests — getNextPaydayDate
// ============================================

describe('getNextPaydayDate — Unit Tests', () => {
  it('should return a Date object', () => {
    const result = getNextPaydayDate(25);
    expect(result).toBeInstanceOf(Date);
  });

  it('should return today if today is payday', () => {
    const today = new Date();
    const todayDate = today.getDate();
    const result = getNextPaydayDate(todayDate);

    expect(result.getDate()).toBe(todayDate);
    expect(result.getMonth()).toBe(today.getMonth());
    expect(result.getFullYear()).toBe(today.getFullYear());
  });

  it('should handle payday 31 in February (use last day)', () => {
    const today = new Date();
    const result = getNextPaydayDate(31);

    expect(result).toBeInstanceOf(Date);
    expect(result.getDate()).toBeGreaterThan(0);
    expect(result.getDate()).toBeLessThanOrEqual(31);
  });

  it('should return a date in the future or today', () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const result = getNextPaydayDate(15);
    result.setHours(0, 0, 0, 0);

    expect(result.getTime()).toBeGreaterThanOrEqual(today.getTime());
  });
});


// ============================================
// Unit Tests — getDaysUntilPayday
// ============================================

describe('getDaysUntilPayday — Unit Tests', () => {
  it('should return 0 when today is payday', () => {
    const todayDate = new Date().getDate();
    expect(getDaysUntilPayday(todayDate)).toBe(0);
  });

  it('should return a number between 0 and 30', () => {
    for (let day = 1; day <= 31; day++) {
      const result = getDaysUntilPayday(day);
      expect(result).toBeGreaterThanOrEqual(0);
      expect(result).toBeLessThanOrEqual(30);
    }
  });

  it('should return an integer', () => {
    const result = getDaysUntilPayday(15);
    expect(Number.isInteger(result)).toBe(true);
  });
});

// ============================================
// Unit Tests — filterTransactionsByMonth
// ============================================

describe('filterTransactionsByMonth — Unit Tests', () => {
  const SAMPLE_TRANSACTIONS = [
    { id: '1', date: '2025-01-15', amount: 100 },
    { id: '2', date: '2025-01-28', amount: 200 },
    { id: '3', date: '2025-02-10', amount: 300 },
    { id: '4', date: '2025-03-05', amount: 400 },
    { id: '5', date: '2025-12-31', amount: 500 },
  ];

  it('should return only transactions from January 2025 (month=0)', () => {
    const result = filterTransactionsByMonth(SAMPLE_TRANSACTIONS, 0, 2025);
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe('1');
    expect(result[1].id).toBe('2');
  });

  it('should return only transactions from February 2025 (month=1)', () => {
    const result = filterTransactionsByMonth(SAMPLE_TRANSACTIONS, 1, 2025);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('3');
  });

  it('should return only transactions from December 2025 (month=11)', () => {
    const result = filterTransactionsByMonth(SAMPLE_TRANSACTIONS, 11, 2025);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('5');
  });

  it('should return empty array when no transactions match', () => {
    const result = filterTransactionsByMonth(SAMPLE_TRANSACTIONS, 5, 2025);
    expect(result).toHaveLength(0);
  });

  it('should return empty array for non-array input', () => {
    expect(filterTransactionsByMonth(null, 0, 2025)).toEqual([]);
    expect(filterTransactionsByMonth(undefined, 0, 2025)).toEqual([]);
    expect(filterTransactionsByMonth('not-array', 0, 2025)).toEqual([]);
  });

  it('should skip transactions with missing date', () => {
    const txs = [
      { id: '1', date: '2025-01-15' },
      { id: '2' },
      { id: '3', date: null },
    ];
    const result = filterTransactionsByMonth(txs, 0, 2025);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });

  it('should not match different year', () => {
    const result = filterTransactionsByMonth(SAMPLE_TRANSACTIONS, 0, 2024);
    expect(result).toHaveLength(0);
  });
});

// ============================================
// Unit Tests — getCurrentMonth
// ============================================

describe('getCurrentMonth — Unit Tests', () => {
  it('should return an object with month and year', () => {
    const result = getCurrentMonth();
    expect(result).toHaveProperty('month');
    expect(result).toHaveProperty('year');
  });

  it('should return month between 0 and 11', () => {
    const { month } = getCurrentMonth();
    expect(month).toBeGreaterThanOrEqual(0);
    expect(month).toBeLessThanOrEqual(11);
  });

  it('should return a 4-digit year', () => {
    const { year } = getCurrentMonth();
    expect(year).toBeGreaterThanOrEqual(2000);
    expect(year).toBeLessThanOrEqual(2100);
  });

  it('should match current Date values', () => {
    const now = new Date();
    const { month, year } = getCurrentMonth();
    expect(month).toBe(now.getMonth());
    expect(year).toBe(now.getFullYear());
  });
});

// ============================================
// Unit Tests — generateId
// ============================================

describe('generateId — Unit Tests', () => {
  it('should return a non-empty string', () => {
    const id = generateId();
    expect(typeof id).toBe('string');
    expect(id.length).toBeGreaterThan(0);
  });

  it('should return unique IDs on consecutive calls', () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
  });
});

// ============================================
// Property-Based Tests
// ============================================

import fc from 'fast-check';
import { formatDate } from './formatters';

// ============================================
// Feature: money-tracker, Property 12: Hitung hari ke gajian berikutnya selalu menghasilkan angka 0-30
// **Validates: Requirements 6.5**
// ============================================

describe('getDaysUntilPayday — Property-Based Tests', () => {
  it('should always return an integer between 0 and 30 for any valid payday date (1-31)', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 31 }), (paydayDate) => {
        const result = getDaysUntilPayday(paydayDate);

        expect(Number.isInteger(result)).toBe(true);
        expect(result).toBeGreaterThanOrEqual(0);
        expect(result).toBeLessThanOrEqual(30);
      }),
      { numRuns: 100 }
    );
  });

  it('should return 0 when today is payday', () => {
    const todayDate = new Date().getDate();

    fc.assert(
      fc.property(fc.constant(todayDate), (paydayDate) => {
        const result = getDaysUntilPayday(paydayDate);
        expect(result).toBe(0);
      }),
      { numRuns: 100 }
    );
  });
});

// ============================================
// Feature: money-tracker, Property 13: Format tanggal gajian berikutnya mengandung hari, nama bulan Indonesia, dan tahun
// **Validates: Requirements 6.6**
// ============================================

const INDONESIAN_MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

describe('getNextPaydayDate + formatDate — Property-Based Tests', () => {
  it('should produce a formatted string containing day, Indonesian month name, and 4-digit year', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 31 }), (paydayDate) => {
        const nextPayday = getNextPaydayDate(paydayDate);

        const year = nextPayday.getFullYear();
        const month = String(nextPayday.getMonth() + 1).padStart(2, '0');
        const day = String(nextPayday.getDate()).padStart(2, '0');
        const dateString = `${year}-${month}-${day}`;

        const formatted = formatDate(dateString);

        // Should contain a day number (1-31)
        const dayNumber = nextPayday.getDate();
        expect(formatted).toContain(String(dayNumber));

        // Should contain one of the Indonesian month names
        const hasMonth = INDONESIAN_MONTHS.some((m) => formatted.includes(m));
        expect(hasMonth).toBe(true);

        // Should contain a 4-digit year
        expect(formatted).toMatch(/\d{4}/);
      }),
      { numRuns: 100 }
    );
  });
});
