/**
 * Saga untuk operasi CRUD kategori transaksi.
 * Validasi duplikat case-insensitive sebelum tambah.
 * Cek apakah kategori digunakan transaksi sebelum hapus.
 * Kategori default "Lainnya" tidak bisa dihapus.
 */

import { call, put, select, takeEvery } from 'redux-saga/effects';
import { validateCategory } from '../utils/validators';
import { ERROR_MESSAGES, DEFAULT_CATEGORY } from '../utils/constants';
import {
  addCategoryRequest,
  addCategorySuccess,
  addCategoryFailure,
  deleteCategoryRequest,
  deleteCategorySuccess,
  deleteCategoryFailure,
  selectAllCategories,
} from '../store/slices/categorySlice';
import { selectAllTransactions } from '../store/slices/transactionSlice';
import { showNotification } from '../store/slices/uiSlice';
import { saveCategoriesToStorage } from './storageSaga';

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
 * Saga: tambah kategori baru.
 * Validasi nama (non-kosong, non-duplikat case-insensitive) → generate ID → dispatch success → simpan.
 */
export function* addCategorySaga(action) {
  try {
    const name = action.payload;
    const existingCategories = yield select(selectAllCategories);
    const validation = validateCategory(name, existingCategories);

    if (!validation.isValid) {
      yield put(addCategoryFailure(validation.error));
      return;
    }

    const category = {
      id: yield call(generateId),
      name: name.trim(),
    };

    yield put(addCategorySuccess(category));

    const allCategories = yield select(selectAllCategories);
    yield call(saveCategoriesToStorage, allCategories);
  } catch (error) {
    yield put(addCategoryFailure('Gagal menambah kategori'));
  }
}

/**
 * Saga: hapus kategori.
 * Cek apakah kategori default → tolak.
 * Cek apakah kategori digunakan transaksi → tolak.
 * Jika aman, hapus → simpan.
 */
export function* deleteCategorySaga(action) {
  try {
    const id = action.payload;

    if (id === DEFAULT_CATEGORY.id) {
      yield put(deleteCategoryFailure(ERROR_MESSAGES.CATEGORY_DEFAULT_DELETE));
      return;
    }

    const allTransactions = yield select(selectAllTransactions);
    const isInUse = allTransactions.some((t) => t.categoryId === id);

    if (isInUse) {
      yield put(deleteCategoryFailure(ERROR_MESSAGES.CATEGORY_IN_USE));
      yield put(showNotification({
        message: ERROR_MESSAGES.CATEGORY_IN_USE,
        type: 'error',
      }));
      return;
    }

    yield put(deleteCategorySuccess(id));

    const allCategories = yield select(selectAllCategories);
    yield call(saveCategoriesToStorage, allCategories);
  } catch (error) {
    yield put(deleteCategoryFailure('Gagal menghapus kategori'));
  }
}

/**
 * Watcher saga: daftarkan semua category saga workers.
 * takeEvery untuk create/delete — setiap request penting.
 */
export default function* categorySaga() {
  yield takeEvery(addCategoryRequest.type, addCategorySaga);
  yield takeEvery(deleteCategoryRequest.type, deleteCategorySaga);
}
