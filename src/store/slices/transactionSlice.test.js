/**
 * Property-based tests untuk transactionSlice.
 * Menggunakan fast-check untuk memverifikasi correctness properties.
 */

import fc from 'fast-check';
import reducer, {
  addTransactionSuccess,
  deleteTransactionSuccess,
  loadTransactionsSuccess,
  setFilter,
  selectFilteredTransactions,
  selectTotalIncome,
  selectTotalExpense,
  selectBalance,
} from './transactionSlice';
import { TRANSACTION_TYPES, FILTER_ALL } from '../../utils/constants';
import { getCurrentMonth } from '../../utils/dateHelpers';

// --- Arbitrary generators ---

const { month: currentMonth, year: currentYear } = getCurrentMonth();

/** Pad angka ke 2 digit */
const pad = (n) => String(n).padStart(2, '0');

/** Generator tanggal YYYY-MM-DD di bulan/tahun saat ini */
const currentMonthDateArb = fc.integer({ min: 1, max: 28 }).map(
  (day) => `${currentYear}-${pad(currentMonth + 1)}-${pad(day)}`
);

/** Generator tipe transaksi */
const typeArb = fc.constantFrom(
  TRANSACTION_TYPES.INCOME,
  TRANSACTION_TYPES.EXPENSE
);

/** Generator transaksi valid di bulan saat ini */
const transactionArb = fc
  .record({
    id: fc.uuid(),
    type: typeArb,
    amount: fc.integer({ min: 1, max: 100_000_000 }),
    categoryId: fc.string({ minLength: 1, maxLength: 10 }).filter((s) => s.trim().length > 0),
    date: currentMonthDateArb,
    note: fc.string({ maxLength: 50 }),
    createdAt: fc.constant(new Date().toISOString()),
  });

/** Generator array transaksi */
const transactionsArb = fc.array(transactionArb, { minLength: 0, maxLength: 20 });

/** Helper: buat root state dari items dan filter */
const makeState = (items, filterOverrides = {}) => ({
  transactions: {
    items,
    loading: { fetch: false, save: false, delete: false },
    error: { fetch: null, save: null, delete: null },
    filter: {
      type: FILTER_ALL,
      categoryId: FILTER_ALL,
      month: currentMonth,
      year: currentYear,
      ...filterOverrides,
    },
    editingTransaction: null,
  },
});

// Feature: money-tracker, Property 1: Menambah transaksi valid menambah item ke daftar
describe('Property 1: Menambah transaksi valid menambah item ke daftar', () => {
  it('should increase items length by 1 and contain the added transaction', () => {
    fc.assert(
      fc.property(transactionsArb, transactionArb, (existing, newTx) => {
        const initialState = reducer(undefined, loadTransactionsSuccess(existing));
        const nextState = reducer(initialState, addTransactionSuccess(newTx));

        // Panjang bertambah satu
        expect(nextState.items).toHaveLength(existing.length + 1);

        // Transaksi terakhir sesuai input
        const added = nextState.items[nextState.items.length - 1];
        expect(added.id).toBe(newTx.id);
        expect(added.type).toBe(newTx.type);
        expect(added.amount).toBe(newTx.amount);
        expect(added.categoryId).toBe(newTx.categoryId);
        expect(added.date).toBe(newTx.date);
      }),
      { numRuns: 100 }
    );
  });
});

// Feature: money-tracker, Property 3: Daftar transaksi selalu terurut berdasarkan tanggal terbaru
describe('Property 3: Daftar transaksi selalu terurut berdasarkan tanggal terbaru', () => {
  it('selectFilteredTransactions returns items sorted descending by date', () => {
    fc.assert(
      fc.property(transactionsArb, (items) => {
        const state = makeState(items);
        const sorted = selectFilteredTransactions(state);

        for (let i = 1; i < sorted.length; i++) {
          const prev = sorted[i - 1].date;
          const curr = sorted[i].date;
          expect(prev >= curr).toBe(true);
        }
      }),
      { numRuns: 100 }
    );
  });
});

// Feature: money-tracker, Property 5: Filter transaksi hanya mengembalikan item yang sesuai kriteria
describe('Property 5: Filter transaksi hanya mengembalikan item yang sesuai kriteria', () => {
  it('filter by type returns only matching transactions', () => {
    fc.assert(
      fc.property(transactionsArb, typeArb, (items, filterType) => {
        const state = makeState(items, { type: filterType });
        const filtered = selectFilteredTransactions(state);

        filtered.forEach((t) => {
          expect(t.type).toBe(filterType);
        });
      }),
      { numRuns: 100 }
    );
  });

  it('filter by categoryId returns only matching transactions', () => {
    fc.assert(
      fc.property(transactionsArb, (items) => {
        if (items.length === 0) return;

        const targetCat = items[0].categoryId;
        const state = makeState(items, { categoryId: targetCat });
        const filtered = selectFilteredTransactions(state);

        filtered.forEach((t) => {
          expect(t.categoryId).toBe(targetCat);
        });
      }),
      { numRuns: 100 }
    );
  });

  it('filter all returns all transactions for the month', () => {
    fc.assert(
      fc.property(transactionsArb, (items) => {
        const state = makeState(items);
        const filtered = selectFilteredTransactions(state);

        // Semua item di bulan saat ini harus ada
        const expectedCount = items.filter((t) => {
          const parts = t.date.split('-');
          const txYear = parseInt(parts[0], 10);
          const txMonth = parseInt(parts[1], 10) - 1;
          return txYear === currentYear && txMonth === currentMonth;
        }).length;

        expect(filtered).toHaveLength(expectedCount);
      }),
      { numRuns: 100 }
    );
  });
});

// Feature: money-tracker, Property 6: Menghapus transaksi menghilangkan item dari daftar
describe('Property 6: Menghapus transaksi menghilangkan item dari daftar', () => {
  it('should remove exactly the deleted transaction', () => {
    const nonEmptyTxArb = fc.array(transactionArb, { minLength: 1, maxLength: 20 });

    fc.assert(
      fc.property(nonEmptyTxArb, (items) => {
        // Pilih transaksi random untuk dihapus
        const indexToDelete = Math.floor(Math.random() * items.length);
        const idToDelete = items[indexToDelete].id;

        const initialState = reducer(undefined, loadTransactionsSuccess(items));
        const nextState = reducer(initialState, deleteTransactionSuccess(idToDelete));

        // Panjang berkurang satu
        expect(nextState.items).toHaveLength(items.length - 1);

        // ID yang dihapus tidak ada lagi
        const ids = nextState.items.map((t) => t.id);
        expect(ids).not.toContain(idToDelete);
      }),
      { numRuns: 100 }
    );
  });
});

// Feature: money-tracker, Property 7: Saldo sama dengan total income dikurangi total expense
describe('Property 7: Saldo sama dengan total income dikurangi total expense', () => {
  it('balance equals sum of income minus sum of expense', () => {
    fc.assert(
      fc.property(transactionsArb, (items) => {
        const state = makeState(items);

        const totalIncome = selectTotalIncome(state);
        const totalExpense = selectTotalExpense(state);
        const balance = selectBalance(state);

        // Hitung manual
        const monthItems = items.filter((t) => {
          const parts = t.date.split('-');
          const txYear = parseInt(parts[0], 10);
          const txMonth = parseInt(parts[1], 10) - 1;
          return txYear === currentYear && txMonth === currentMonth;
        });

        const expectedIncome = monthItems
          .filter((t) => t.type === TRANSACTION_TYPES.INCOME)
          .reduce((sum, t) => sum + t.amount, 0);

        const expectedExpense = monthItems
          .filter((t) => t.type === TRANSACTION_TYPES.EXPENSE)
          .reduce((sum, t) => sum + t.amount, 0);

        expect(totalIncome).toBe(expectedIncome);
        expect(totalExpense).toBe(expectedExpense);
        expect(balance).toBe(expectedIncome - expectedExpense);
      }),
      { numRuns: 100 }
    );
  });
});
