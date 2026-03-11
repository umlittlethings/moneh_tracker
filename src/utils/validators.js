/**
 * Fungsi validasi untuk aplikasi Money Tracker.
 * Setiap fungsi mengembalikan objek hasil validasi, tidak pernah throw error.
 */

import { ERROR_MESSAGES, TRANSACTION_TYPES } from './constants';

const VALID_TYPES = [TRANSACTION_TYPES.INCOME, TRANSACTION_TYPES.EXPENSE];
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const MIN_PAYDAY = 1;
const MAX_PAYDAY = 31;

/**
 * Memvalidasi data transaksi.
 * @param {Object} params - Data transaksi
 * @param {string} params.type - Tipe transaksi ('income' | 'expense')
 * @param {number} params.amount - Jumlah transaksi (harus > 0)
 * @param {string} params.categoryId - ID kategori (non-empty string)
 * @param {string} params.date - Tanggal format YYYY-MM-DD
 * @returns {{ isValid: boolean, errors: Object.<string, string> }}
 */
export const validateTransaction = ({ type, amount, categoryId, date } = {}) => {
  const errors = {};

  if (!VALID_TYPES.includes(type)) {
    errors.type = ERROR_MESSAGES.TYPE_INVALID;
  }

  if (amount === null || amount === undefined || amount === '') {
    errors.amount = ERROR_MESSAGES.AMOUNT_REQUIRED;
  } else if (typeof amount !== 'number' || isNaN(amount) || amount <= 0) {
    errors.amount = ERROR_MESSAGES.AMOUNT_POSITIVE;
  }

  if (!categoryId || typeof categoryId !== 'string' || categoryId.trim() === '') {
    errors.category = ERROR_MESSAGES.CATEGORY_REQUIRED;
  }

  if (!date || typeof date !== 'string' || date.trim() === '') {
    errors.date = ERROR_MESSAGES.DATE_REQUIRED;
  } else if (!DATE_REGEX.test(date)) {
    errors.date = ERROR_MESSAGES.DATE_REQUIRED;
  }

  return { isValid: Object.keys(errors).length === 0, errors };
};

/**
 * Memvalidasi nama kategori baru.
 * @param {string} name - Nama kategori yang akan ditambahkan
 * @param {Array<{id: string, name: string}>} existingCategories - Daftar kategori yang sudah ada
 * @returns {{ isValid: boolean, error: string|null }}
 */
export const validateCategory = (name, existingCategories = []) => {
  if (!name || typeof name !== 'string' || name.trim() === '') {
    return { isValid: false, error: ERROR_MESSAGES.CATEGORY_NAME_EMPTY };
  }

  const trimmedName = name.trim().toLowerCase();
  const isDuplicate = existingCategories.some(
    (cat) => cat.name.trim().toLowerCase() === trimmedName
  );

  if (isDuplicate) {
    return { isValid: false, error: ERROR_MESSAGES.CATEGORY_DUPLICATE };
  }

  return { isValid: true, error: null };
};

/**
 * Memvalidasi tanggal gajian.
 * @param {number} date - Tanggal gajian (harus integer 1-31)
 * @returns {{ isValid: boolean, error: string|null }}
 */
export const validatePaydayDate = (date) => {
  if (
    typeof date !== 'number' ||
    isNaN(date) ||
    !Number.isInteger(date) ||
    date < MIN_PAYDAY ||
    date > MAX_PAYDAY
  ) {
    return { isValid: false, error: ERROR_MESSAGES.PAYDAY_INVALID };
  }

  return { isValid: true, error: null };
};
