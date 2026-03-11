/**
 * Redux slice untuk manajemen tanggal gajian.
 * Menyimpan tanggal gajian (1-31) dan menyediakan selector
 * untuk menghitung hari menuju gajian berikutnya.
 */

import { createSlice, createSelector } from '@reduxjs/toolkit';
import { getDaysUntilPayday, getNextPaydayDate } from '../../utils/dateHelpers';
import { formatDate } from '../../utils/formatters';

const initialState = {
  date: null,
  loading: false,
  error: null,
};

const paydaySlice = createSlice({
  name: 'payday',
  initialState,
  reducers: {
    setPaydayRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    setPaydaySuccess: (state, action) => {
      state.loading = false;
      state.date = action.payload;
    },
    setPaydayFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    loadPaydaySuccess: (state, action) => {
      state.date = action.payload;
      state.loading = false;
    },
  },
});

export const {
  setPaydayRequest,
  setPaydaySuccess,
  setPaydayFailure,
  loadPaydaySuccess,
} = paydaySlice.actions;

// --- Selectors ---

export const selectPaydayDate = (state) => state.payday.date;

export const selectPaydayLoading = (state) => state.payday.loading;

export const selectPaydayError = (state) => state.payday.error;

export const selectDaysUntilPayday = createSelector(
  [selectPaydayDate],
  (date) => {
    if (date === null || date === undefined) {
      return null;
    }
    return getDaysUntilPayday(date);
  }
);

export const selectNextPaydayFormatted = createSelector(
  [selectPaydayDate],
  (date) => {
    if (date === null || date === undefined) {
      return null;
    }
    const nextPayday = getNextPaydayDate(date);
    return formatDate(nextPayday.toISOString().split('T')[0]);
  }
);

export default paydaySlice.reducer;
