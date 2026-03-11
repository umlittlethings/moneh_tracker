/**
 * Saga untuk operasi CRUD transaksi.
 * Validasi data sebelum dispatch success.
 * Generate ID dengan crypto.randomUUID() (dengan fallback).
 * Simpan ke localStorage setelah success.
 */

import { call, put, select, takeEvery } from 'redux-saga/effects';
import { validateTransaction } from '../utils/validators';
import {
  addTransactionRequest,
  addTransactionSuccess,
  addTransactionFailure,
  editTransactionRequest,
  editTransactionSuccess,
  editTransactionFailure,
  deleteTransactionRequest,
  deleteTransactionSuccess,
  deleteTransactionFailure,
  selectAllTransactions,
} from '../store/slices/transactionSlice';
import { showNotification } from '../store/slices/uiSlice';
import { saveTransactionsToStorage } from './storageSaga';

/**
 * Generate UUID unik. Fallback jika crypto.randomUUID tidak tersedia.
 * @returns {string} UUID string
 */
const generateId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36);
};

/**
 * Saga: tambah transaksi baru.
 * Validasi → generate ID → dispatch success → simpan ke localStorage.
 */
export function* addTransactionSaga(action) {
  try {
    const { type, amount, categoryId, date, note } = action.payload;
    const validation = validateTransaction({ type, amount, categoryId, date });

    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0];
      yield put(addTransactionFailure(firstError));
      return;
    }

    const transaction = {
      id: yield call(generateId),
      type,
      amount,
      categoryId,
      date,
      note: note || '',
      createdAt: new Date().toISOString(),
    };

    yield put(addTransactionSuccess(transaction));

    const allTransactions = yield select(selectAllTransactions);
    yield call(saveTransactionsToStorage, allTransactions);
  } catch (error) {
    yield put(addTransactionFailure('Gagal menyimpan transaksi'));
  }
}

/**
 * Saga: edit transaksi yang sudah ada.
 * Validasi → dispatch success → simpan ke localStorage.
 */
export function* editTransactionSaga(action) {
  try {
    const { id, type, amount, categoryId, date, note } = action.payload;
    const validation = validateTransaction({ type, amount, categoryId, date });

    if (!validation.isValid) {
      const firstError = Object.values(validation.errors)[0];
      yield put(editTransactionFailure(firstError));
      return;
    }

    const allTransactions = yield select(selectAllTransactions);
    const existing = allTransactions.find((t) => t.id === id);

    const updated = {
      id,
      type,
      amount,
      categoryId,
      date,
      note: note || '',
      createdAt: existing?.createdAt || new Date().toISOString(),
    };

    yield put(editTransactionSuccess(updated));

    const updatedTransactions = yield select(selectAllTransactions);
    yield call(saveTransactionsToStorage, updatedTransactions);
  } catch (error) {
    yield put(editTransactionFailure('Gagal memperbarui transaksi'));
  }
}

/**
 * Saga: hapus transaksi berdasarkan ID.
 * Dispatch success → simpan ke localStorage.
 */
export function* deleteTransactionSaga(action) {
  try {
    const id = action.payload;
    yield put(deleteTransactionSuccess(id));

    const allTransactions = yield select(selectAllTransactions);
    yield call(saveTransactionsToStorage, allTransactions);
  } catch (error) {
    yield put(deleteTransactionFailure('Gagal menghapus transaksi'));
  }
}

/**
 * Watcher saga: daftarkan semua transaction saga workers.
 * takeEvery untuk create/edit/delete — setiap request penting.
 */
export default function* transactionSaga() {
  yield takeEvery(addTransactionRequest.type, addTransactionSaga);
  yield takeEvery(editTransactionRequest.type, editTransactionSaga);
  yield takeEvery(deleteTransactionRequest.type, deleteTransactionSaga);
}
