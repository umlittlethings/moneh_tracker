/**
 * Redux slice untuk manajemen transaksi.
 * Mengelola state transaksi, filter, loading, dan error.
 * Selectors memoized menggunakan createSelector dari RTK.
 */

import { createSlice, createSelector } from '@reduxjs/toolkit';
import { TRANSACTION_TYPES, FILTER_ALL } from '../../utils/constants';
import { getCurrentMonth, filterTransactionsByMonth } from '../../utils/dateHelpers';

const { month: currentMonth, year: currentYear } = getCurrentMonth();

const initialState = {
  items: [],
  loading: {
    fetch: false,
    save: false,
    delete: false,
  },
  error: {
    fetch: null,
    save: null,
    delete: null,
  },
  filter: {
    type: FILTER_ALL,
    categoryId: FILTER_ALL,
    month: currentMonth,
    year: currentYear,
  },
  editingTransaction: null,
};

const transactionSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    addTransactionRequest: (state) => {
      state.loading.save = true;
      state.error.save = null;
    },
    addTransactionSuccess: (state, action) => {
      state.loading.save = false;
      state.items.push(action.payload);
    },
    addTransactionFailure: (state, action) => {
      state.loading.save = false;
      state.error.save = action.payload;
    },

    editTransactionRequest: (state) => {
      state.loading.save = true;
      state.error.save = null;
    },
    editTransactionSuccess: (state, action) => {
      state.loading.save = false;
      const index = state.items.findIndex((t) => t.id === action.payload.id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    editTransactionFailure: (state, action) => {
      state.loading.save = false;
      state.error.save = action.payload;
    },

    deleteTransactionRequest: (state) => {
      state.loading.delete = true;
      state.error.delete = null;
    },
    deleteTransactionSuccess: (state, action) => {
      state.loading.delete = false;
      state.items = state.items.filter((t) => t.id !== action.payload);
    },
    deleteTransactionFailure: (state, action) => {
      state.loading.delete = false;
      state.error.delete = action.payload;
    },

    loadTransactionsSuccess: (state, action) => {
      state.items = action.payload;
      state.loading.fetch = false;
    },

    setFilter: (state, action) => {
      state.filter = { ...state.filter, ...action.payload };
    },

    setEditingTransaction: (state, action) => {
      state.editingTransaction = action.payload;
    },

    clearError: (state, action) => {
      const operation = action.payload;
      if (operation && state.error[operation] !== undefined) {
        state.error[operation] = null;
      } else {
        state.error = initialState.error;
      }
    },
  },
});

export const {
  addTransactionRequest,
  addTransactionSuccess,
  addTransactionFailure,
  editTransactionRequest,
  editTransactionSuccess,
  editTransactionFailure,
  deleteTransactionRequest,
  deleteTransactionSuccess,
  deleteTransactionFailure,
  loadTransactionsSuccess,
  setFilter,
  setEditingTransaction,
  clearError,
} = transactionSlice.actions;

// --- Selectors ---

/** Semua transaksi tanpa filter */
export const selectAllTransactions = (state) => state.transactions.items;

/** Filter state saat ini */
export const selectTransactionFilter = (state) => state.transactions.filter;

/** Loading state untuk save */
export const selectTransactionSaveLoading = (state) => state.transactions.loading.save;

/** Loading state untuk delete */
export const selectTransactionDeleteLoading = (state) => state.transactions.loading.delete;

/** Error state untuk save */
export const selectTransactionSaveError = (state) => state.transactions.error.save;

/** Transaksi yang sedang diedit */
export const selectEditingTransaction = (state) => state.transactions.editingTransaction;

/**
 * Transaksi yang sudah difilter berdasarkan tipe, kategori, bulan, dan tahun.
 * Diurutkan descending berdasarkan tanggal (terbaru di atas).
 */
export const selectFilteredTransactions = createSelector(
  [selectAllTransactions, selectTransactionFilter],
  (items, filter) => {
    let filtered = filterTransactionsByMonth(items, filter.month, filter.year);

    if (filter.type !== FILTER_ALL) {
      filtered = filtered.filter((t) => t.type === filter.type);
    }

    if (filter.categoryId !== FILTER_ALL) {
      filtered = filtered.filter((t) => t.categoryId === filter.categoryId);
    }

    return [...filtered].sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return (b.createdAt || '').localeCompare(a.createdAt || '');
    });
  }
);

/** Total income dari transaksi yang sudah difilter (bulan/tahun) */
export const selectTotalIncome = createSelector(
  [selectAllTransactions, selectTransactionFilter],
  (items, filter) => {
    const monthly = filterTransactionsByMonth(items, filter.month, filter.year);
    return monthly
      .filter((t) => t.type === TRANSACTION_TYPES.INCOME)
      .reduce((sum, t) => sum + t.amount, 0);
  }
);

/** Total expense dari transaksi yang sudah difilter (bulan/tahun) */
export const selectTotalExpense = createSelector(
  [selectAllTransactions, selectTransactionFilter],
  (items, filter) => {
    const monthly = filterTransactionsByMonth(items, filter.month, filter.year);
    return monthly
      .filter((t) => t.type === TRANSACTION_TYPES.EXPENSE)
      .reduce((sum, t) => sum + t.amount, 0);
  }
);

/** Saldo = total income - total expense (bulan terpilih) */
export const selectBalance = createSelector(
  [selectTotalIncome, selectTotalExpense],
  (income, expense) => income - expense
);

/** Income bulan terpilih (alias, sama dengan selectTotalIncome) */
export const selectMonthlyIncome = selectTotalIncome;

/** Expense bulan terpilih (alias, sama dengan selectTotalExpense) */
export const selectMonthlyExpense = selectTotalExpense;

/** Balance bulan terpilih (alias, sama dengan selectBalance) */
export const selectMonthlyBalance = selectBalance;

export default transactionSlice.reducer;
