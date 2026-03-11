/**
 * Saga untuk akses localStorage.
 * Semua baca/tulis localStorage dibungkus try-catch.
 * Jika data corrupt atau localStorage tidak tersedia,
 * fallback ke state kosong + dispatch showNotification warning.
 */

import { call, put } from 'redux-saga/effects';
import { STORAGE_KEYS, ERROR_MESSAGES, DEFAULT_CATEGORY } from '../utils/constants';
import { loadTransactionsSuccess } from '../store/slices/transactionSlice';
import { loadCategoriesSuccess } from '../store/slices/categorySlice';
import { loadPaydaySuccess } from '../store/slices/paydaySlice';
import { showNotification } from '../store/slices/uiSlice';

/**
 * Helper: baca item dari localStorage dan parse JSON.
 * @param {string} key - localStorage key
 * @returns {*} parsed value atau null jika gagal
 */
const readFromStorage = (key) => {
  const raw = localStorage.getItem(key);
  if (raw === null) {
    return null;
  }
  return JSON.parse(raw);
};

/**
 * Helper: tulis item ke localStorage dengan JSON.stringify.
 * @param {string} key - localStorage key
 * @param {*} value - data yang akan disimpan
 */
const writeToStorage = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

/**
 * Saga inisialisasi: baca semua data dari localStorage saat app dimuat.
 * Dispatch loadSuccess untuk setiap slice, atau fallback jika gagal.
 */
export function* initAppSaga() {
  // Baca transaksi
  try {
    const transactions = yield call(readFromStorage, STORAGE_KEYS.TRANSACTIONS);
    if (Array.isArray(transactions)) {
      yield put(loadTransactionsSuccess(transactions));
    }
  } catch (error) {
    yield put(loadTransactionsSuccess([]));
    yield put(showNotification({
      message: ERROR_MESSAGES.STORAGE_CORRUPT,
      type: 'warning',
    }));
  }

  // Baca kategori
  try {
    const categories = yield call(readFromStorage, STORAGE_KEYS.CATEGORIES);
    if (Array.isArray(categories) && categories.length > 0) {
      yield put(loadCategoriesSuccess(categories));
    }
  } catch (error) {
    yield put(loadCategoriesSuccess([{ ...DEFAULT_CATEGORY }]));
    yield put(showNotification({
      message: ERROR_MESSAGES.STORAGE_CORRUPT,
      type: 'warning',
    }));
  }

  // Baca tanggal gajian
  try {
    const payday = yield call(readFromStorage, STORAGE_KEYS.PAYDAY);
    if (payday !== null && payday !== undefined) {
      yield put(loadPaydaySuccess(payday));
    }
  } catch (error) {
    yield put(loadPaydaySuccess(null));
    yield put(showNotification({
      message: ERROR_MESSAGES.STORAGE_CORRUPT,
      type: 'warning',
    }));
  }
}

/**
 * Simpan daftar transaksi ke localStorage.
 * @param {Array} transactions - array transaksi
 */
export function* saveTransactionsToStorage(transactions) {
  try {
    yield call(writeToStorage, STORAGE_KEYS.TRANSACTIONS, transactions);
  } catch (error) {
    yield put(showNotification({
      message: ERROR_MESSAGES.STORAGE_WRITE_ERROR,
      type: 'warning',
    }));
  }
}

/**
 * Simpan daftar kategori ke localStorage.
 * @param {Array} categories - array kategori
 */
export function* saveCategoriesToStorage(categories) {
  try {
    yield call(writeToStorage, STORAGE_KEYS.CATEGORIES, categories);
  } catch (error) {
    yield put(showNotification({
      message: ERROR_MESSAGES.STORAGE_WRITE_ERROR,
      type: 'warning',
    }));
  }
}

/**
 * Simpan tanggal gajian ke localStorage.
 * @param {number|null} date - tanggal gajian (1-31)
 */
export function* savePaydayToStorage(date) {
  try {
    yield call(writeToStorage, STORAGE_KEYS.PAYDAY, date);
  } catch (error) {
    yield put(showNotification({
      message: ERROR_MESSAGES.STORAGE_WRITE_ERROR,
      type: 'warning',
    }));
  }
}

// Export helpers untuk testing
export { readFromStorage, writeToStorage };
