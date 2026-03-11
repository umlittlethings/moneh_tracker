/**
 * Property-based test untuk round-trip localStorage.
 * Feature: money-tracker, Property 14: Round-trip serialisasi localStorage
 * menghasilkan data identik.
 * Validates: Requirements 8.2, 8.3, 8.7
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import * as fc from 'fast-check';
import { readFromStorage, writeToStorage } from './storageSaga';
import { STORAGE_KEYS, TRANSACTION_TYPES } from '../utils/constants';

// Mock localStorage
const createMockLocalStorage = () => {
  const store = {};
  return {
    getItem: (key) => (key in store ? store[key] : null),
    setItem: (key, value) => { store[key] = String(value); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { Object.keys(store).forEach((k) => delete store[k]); },
  };
};

beforeEach(() => {
  Object.defineProperty(globalThis, 'localStorage', {
    value: createMockLocalStorage(),
    writable: true,
    configurable: true,
  });
});

// --- Arbitrary generators ---

const validDateArb = fc.record({
  year: fc.integer({ min: 2000, max: 2099 }),
  month: fc.integer({ min: 1, max: 12 }),
  day: fc.integer({ min: 1, max: 28 }),
}).map(({ year, month, day }) => {
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
});

const validIsoDateTimeArb = validDateArb.map((dateStr) => {
  return new Date(dateStr + 'T00:00:00.000Z').toISOString();
});

const transactionArb = fc.record({
  id: fc.uuid(),
  type: fc.constantFrom(TRANSACTION_TYPES.INCOME, TRANSACTION_TYPES.EXPENSE),
  amount: fc.double({ min: 0.01, max: 1e9, noNaN: true }),
  categoryId: fc.string({ minLength: 1, maxLength: 36 }),
  date: validDateArb,
  note: fc.string({ maxLength: 200 }),
  createdAt: validIsoDateTimeArb,
});

const categoryArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 50 }),
});

const paydayArb = fc.oneof(
  fc.constant(null),
  fc.integer({ min: 1, max: 31 })
);

describe('Property 14: Round-trip serialisasi localStorage menghasilkan data identik', () => {
  it('round-trip transaksi: write lalu read menghasilkan data identik', () => {
    fc.assert(
      fc.property(fc.array(transactionArb, { maxLength: 20 }), (transactions) => {
        writeToStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
        const result = readFromStorage(STORAGE_KEYS.TRANSACTIONS);
        expect(result).toEqual(transactions);
      }),
      { numRuns: 100 }
    );
  });

  it('round-trip kategori: write lalu read menghasilkan data identik', () => {
    fc.assert(
      fc.property(fc.array(categoryArb, { maxLength: 20 }), (categories) => {
        writeToStorage(STORAGE_KEYS.CATEGORIES, categories);
        const result = readFromStorage(STORAGE_KEYS.CATEGORIES);
        expect(result).toEqual(categories);
      }),
      { numRuns: 100 }
    );
  });

  it('round-trip tanggal gajian: write lalu read menghasilkan data identik', () => {
    fc.assert(
      fc.property(paydayArb, (payday) => {
        writeToStorage(STORAGE_KEYS.PAYDAY, payday);
        const result = readFromStorage(STORAGE_KEYS.PAYDAY);
        expect(result).toEqual(payday);
      }),
      { numRuns: 100 }
    );
  });

  it('readFromStorage mengembalikan null untuk key yang belum ada', () => {
    const result = readFromStorage('nonexistent_key');
    expect(result).toBeNull();
  });
});
