/**
 * Property-Based Tests untuk utils/validators.js
 * Menggunakan fast-check untuk memverifikasi correctness properties.
 */
import fc from 'fast-check';
import { validateTransaction, validateCategory, validatePaydayDate } from './validators';
import { TRANSACTION_TYPES, ERROR_MESSAGES } from './constants';

// ============================================
// Generators
// ============================================

/** Generator untuk tanggal valid format YYYY-MM-DD */
const validDateArb = fc
  .record({
    year: fc.integer({ min: 2000, max: 2099 }),
    month: fc.integer({ min: 1, max: 12 }),
    day: fc.integer({ min: 1, max: 28 }),
  })
  .map(({ year, month, day }) => {
    const m = String(month).padStart(2, '0');
    const d = String(day).padStart(2, '0');
    return `${year}-${m}-${d}`;
  });

/** Generator untuk tipe transaksi valid */
const validTypeArb = fc.constantFrom(
  TRANSACTION_TYPES.INCOME,
  TRANSACTION_TYPES.EXPENSE
);

/** Generator untuk amount valid (angka positif > 0) */
const validAmountArb = fc.double({ min: 0.01, max: 1e9, noNaN: true });

/** Generator untuk categoryId valid (non-empty string) */
const validCategoryIdArb = fc
  .string({ minLength: 1, maxLength: 50 })
  .filter((s) => s.trim().length > 0);

/** Generator untuk transaksi yang sepenuhnya valid */
const validTransactionArb = fc.record({
  type: validTypeArb,
  amount: validAmountArb,
  categoryId: validCategoryIdArb,
  date: validDateArb,
});

/** Generator untuk nama kategori non-empty setelah trim */
const validCategoryNameArb = fc
  .string({ minLength: 1, maxLength: 100 })
  .filter((s) => s.trim().length > 0);

// ============================================
// Property 2: Validasi transaksi menolak semua input tidak valid
// Feature: money-tracker, Property 2: Validasi transaksi menolak semua input tidak valid
// **Validates: Requirements 1.2, 1.3, 1.4, 1.5, 3.2**
// ============================================

describe('validateTransaction — Property-Based Tests', () => {
  it('should return isValid: true for any fully valid transaction', () => {
    fc.assert(
      fc.property(validTransactionArb, (txn) => {
        const result = validateTransaction(txn);
        return (
          result.isValid === true &&
          Object.keys(result.errors).length === 0
        );
      }),
      { numRuns: 100 }
    );
  });

  it('should reject when type is not income or expense', () => {
    fc.assert(
      fc.property(
        fc.string().filter((s) => s !== 'income' && s !== 'expense'),
        validAmountArb,
        validCategoryIdArb,
        validDateArb,
        (type, amount, categoryId, date) => {
          const result = validateTransaction({ type, amount, categoryId, date });
          return (
            result.isValid === false &&
            result.errors.type === ERROR_MESSAGES.TYPE_INVALID
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject when amount is zero or negative', () => {
    fc.assert(
      fc.property(
        validTypeArb,
        fc.double({ min: -1e9, max: 0, noNaN: true }),
        validCategoryIdArb,
        validDateArb,
        (type, amount, categoryId, date) => {
          const result = validateTransaction({ type, amount, categoryId, date });
          return result.isValid === false && 'amount' in result.errors;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject when amount is NaN', () => {
    fc.assert(
      fc.property(
        validTypeArb,
        validCategoryIdArb,
        validDateArb,
        (type, categoryId, date) => {
          const result = validateTransaction({ type, amount: NaN, categoryId, date });
          return result.isValid === false && 'amount' in result.errors;
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject when categoryId is empty string', () => {
    fc.assert(
      fc.property(
        validTypeArb,
        validAmountArb,
        fc.constantFrom('', '   ', '\t'),
        validDateArb,
        (type, amount, categoryId, date) => {
          const result = validateTransaction({ type, amount, categoryId, date });
          return (
            result.isValid === false &&
            result.errors.category === ERROR_MESSAGES.CATEGORY_REQUIRED
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject when date is empty or invalid format', () => {
    fc.assert(
      fc.property(
        validTypeArb,
        validAmountArb,
        validCategoryIdArb,
        fc.constantFrom('', '   ', 'not-a-date', '2025/07/01', '25-07-2025'),
        (type, amount, categoryId, date) => {
          const result = validateTransaction({ type, amount, categoryId, date });
          return (
            result.isValid === false &&
            result.errors.date === ERROR_MESSAGES.DATE_REQUIRED
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should report errors for all invalid fields simultaneously', () => {
    fc.assert(
      fc.property(
        fc.string().filter((s) => s !== 'income' && s !== 'expense'),
        fc.double({ min: -1e9, max: 0, noNaN: true }),
        (badType, badAmount) => {
          const result = validateTransaction({
            type: badType,
            amount: badAmount,
            categoryId: '',
            date: '',
          });
          return (
            result.isValid === false &&
            'type' in result.errors &&
            'amount' in result.errors &&
            'category' in result.errors &&
            'date' in result.errors
          );
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ============================================
// Property 9: Validasi kategori menolak nama kosong dan duplikat case-insensitive
// Feature: money-tracker, Property 9: Validasi kategori menolak nama kosong dan duplikat case-insensitive
// **Validates: Requirements 5.1, 5.2, 5.3**
// ============================================

describe('validateCategory — Property-Based Tests', () => {
  it('should reject empty or whitespace-only names', () => {
    const whitespaceArb = fc.constantFrom('', ' ', '  ', '\t', '\n', '  \t\n  ');
    fc.assert(
      fc.property(whitespaceArb, (name) => {
        const result = validateCategory(name, []);
        return (
          result.isValid === false &&
          result.error === ERROR_MESSAGES.CATEGORY_NAME_EMPTY
        );
      }),
      { numRuns: 100 }
    );
  });

  it('should reject duplicate names case-insensitively', () => {
    fc.assert(
      fc.property(
        validCategoryNameArb,
        fc.constantFrom('lower', 'UPPER', 'MiXeD'),
        (baseName, caseType) => {
          const trimmed = baseName.trim();
          // Build existing list with the name
          const existing = [{ id: 'cat-1', name: trimmed }];

          // Transform case for the input
          let inputName;
          if (caseType === 'lower') inputName = trimmed.toLowerCase();
          else if (caseType === 'UPPER') inputName = trimmed.toUpperCase();
          else inputName = trimmed.split('').map((c, i) => i % 2 === 0 ? c.toLowerCase() : c.toUpperCase()).join('');

          const result = validateCategory(inputName, existing);
          return (
            result.isValid === false &&
            result.error === ERROR_MESSAGES.CATEGORY_DUPLICATE
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should accept valid unique category names', () => {
    fc.assert(
      fc.property(validCategoryNameArb, (name) => {
        // Existing categories do not contain this name
        const existing = [
          { id: 'cat-1', name: 'KategoriYangBerbeda_XYZ_999' },
        ];
        // Only test if name is truly different
        const trimmedLower = name.trim().toLowerCase();
        if (trimmedLower === 'kategoriyangberbeda_xyz_999') return true;

        const result = validateCategory(name, existing);
        return result.isValid === true && result.error === null;
      }),
      { numRuns: 100 }
    );
  });

  it('should accept any non-empty name when existing list is empty', () => {
    fc.assert(
      fc.property(validCategoryNameArb, (name) => {
        const result = validateCategory(name, []);
        return result.isValid === true && result.error === null;
      }),
      { numRuns: 100 }
    );
  });
});

// ============================================
// Property 11: Validasi tanggal gajian hanya menerima integer 1-31
// Feature: money-tracker, Property 11: Validasi tanggal gajian hanya menerima integer 1-31
// **Validates: Requirements 6.1, 6.2, 6.3**
// ============================================

describe('validatePaydayDate — Property-Based Tests', () => {
  it('should accept any integer from 1 to 31', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 31 }), (date) => {
        const result = validatePaydayDate(date);
        return result.isValid === true && result.error === null;
      }),
      { numRuns: 100 }
    );
  });

  it('should reject integers less than 1', () => {
    fc.assert(
      fc.property(fc.integer({ min: -1000, max: 0 }), (date) => {
        const result = validatePaydayDate(date);
        return (
          result.isValid === false &&
          result.error === ERROR_MESSAGES.PAYDAY_INVALID
        );
      }),
      { numRuns: 100 }
    );
  });

  it('should reject integers greater than 31', () => {
    fc.assert(
      fc.property(fc.integer({ min: 32, max: 1000 }), (date) => {
        const result = validatePaydayDate(date);
        return (
          result.isValid === false &&
          result.error === ERROR_MESSAGES.PAYDAY_INVALID
        );
      }),
      { numRuns: 100 }
    );
  });

  it('should reject non-integer numbers (floats)', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0.01, max: 31.99, noNaN: true }).filter(
          (n) => !Number.isInteger(n)
        ),
        (date) => {
          const result = validatePaydayDate(date);
          return (
            result.isValid === false &&
            result.error === ERROR_MESSAGES.PAYDAY_INVALID
          );
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should reject NaN', () => {
    const result = validatePaydayDate(NaN);
    expect(result.isValid).toBe(false);
    expect(result.error).toBe(ERROR_MESSAGES.PAYDAY_INVALID);
  });

  it('should reject non-number inputs (string, null, undefined, boolean)', () => {
    fc.assert(
      fc.property(
        fc.oneof(
          fc.string(),
          fc.constant(null),
          fc.constant(undefined),
          fc.boolean()
        ),
        (date) => {
          const result = validatePaydayDate(date);
          return (
            result.isValid === false &&
            result.error === ERROR_MESSAGES.PAYDAY_INVALID
          );
        }
      ),
      { numRuns: 100 }
    );
  });
});
