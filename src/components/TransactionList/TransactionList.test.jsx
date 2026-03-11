/**
 * Tests untuk TransactionItem dan TransactionList
 * Property-based tests menggunakan fast-check + React Testing Library
 */
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import fc from 'fast-check';
import TransactionItem from './TransactionItem';
import { formatRupiah, formatShortDate } from '../../utils/formatters';
import { TRANSACTION_TYPES } from '../../utils/constants';

// ============================================
// Arbitrary generators
// ============================================

const transactionTypeArb = fc.constantFrom(
  TRANSACTION_TYPES.INCOME,
  TRANSACTION_TYPES.EXPENSE
);

const validDateArb = fc.date({
  min: new Date('2020-01-01'),
  max: new Date('2030-12-31'),
  noInvalidDate: true,
}).map((d) => d.toISOString().split('T')[0]);

const validTransactionArb = fc.record({
  id: fc.uuid(),
  type: transactionTypeArb,
  amount: fc.integer({ min: 1, max: 999999999 }),
  categoryId: fc.string({ minLength: 1, maxLength: 20 }),
  date: validDateArb,
  note: fc.string({ minLength: 0, maxLength: 50 }),
  createdAt: fc.constant(new Date().toISOString()),
});

const categoryNameArb = fc.string({ minLength: 1, maxLength: 30 }).filter(
  (s) => s.trim().length > 0
);

// ============================================
// Property-Based Tests
// ============================================

describe('TransactionItem — Property-Based Tests', () => {
  // Feature: money-tracker, Property 4: Setiap transaksi yang dirender menampilkan semua field wajib
  // **Validates: Requirements 2.2**

  it('should display type, amount (Rupiah), category name, and date for any valid transaction', () => {
    fc.assert(
      fc.property(
        validTransactionArb,
        categoryNameArb,
        (transaction, categoryName) => {
          const { container, unmount } = render(
            <TransactionItem
              transaction={transaction}
              categoryName={categoryName}
              onEdit={() => {}}
              onDelete={() => {}}
            />
          );

          const text = container.textContent;

          const isIncome = transaction.type === TRANSACTION_TYPES.INCOME;
          const typeLabel = isIncome ? 'Income' : 'Expense';

          // Tipe transaksi harus ditampilkan
          const hasType = text.includes(typeLabel);

          // Jumlah dalam format Rupiah harus ditampilkan
          const formattedAmount = formatRupiah(transaction.amount);
          const hasAmount = text.includes(formattedAmount);

          // Nama kategori harus ditampilkan
          const hasCategory = text.includes(categoryName);

          // Tanggal harus ditampilkan
          const formattedDate = formatShortDate(transaction.date);
          const hasDate = text.includes(formattedDate);

          unmount();

          return hasType && hasAmount && hasCategory && hasDate;
        }
      ),
      { numRuns: 100 }
    );
  });
});
