/**
 * Konstanta global untuk aplikasi Money Tracker.
 * File ini adalah satu-satunya sumber kebenaran untuk semua string konstanta.
 */

/** Key yang digunakan untuk menyimpan data di localStorage */
export const STORAGE_KEYS = {
  TRANSACTIONS: 'money_tracker_transactions',
  CATEGORIES: 'money_tracker_categories',
  PAYDAY: 'money_tracker_payday',
};

/** Tipe transaksi yang valid */
export const TRANSACTION_TYPES = {
  INCOME: 'income',
  EXPENSE: 'expense',
};

/** Kategori default yang selalu tersedia dan tidak bisa dihapus */
export const DEFAULT_CATEGORY = { id: 'default', name: 'Lainnya' };

/** Nilai filter untuk menampilkan semua item */
export const FILTER_ALL = 'all';

/** Pesan error dalam bahasa Indonesia */
export const ERROR_MESSAGES = {
  // Validasi transaksi
  AMOUNT_REQUIRED: 'Jumlah harus diisi',
  AMOUNT_POSITIVE: 'Jumlah harus lebih dari 0',
  TYPE_INVALID: 'Tipe transaksi harus income atau expense',
  CATEGORY_REQUIRED: 'Kategori harus dipilih',
  DATE_REQUIRED: 'Tanggal harus diisi',

  // Validasi kategori
  CATEGORY_NAME_EMPTY: 'Nama kategori tidak boleh kosong',
  CATEGORY_DUPLICATE: 'Kategori dengan nama tersebut sudah ada',
  CATEGORY_IN_USE: 'Kategori tidak dapat dihapus karena masih digunakan oleh transaksi',
  CATEGORY_DEFAULT_DELETE: 'Kategori "Lainnya" tidak dapat dihapus',

  // Validasi tanggal gajian
  PAYDAY_INVALID: 'Tanggal gajian harus angka bulat antara 1 dan 31',

  // localStorage
  STORAGE_READ_ERROR: 'Gagal membaca data tersimpan. Menggunakan data kosong.',
  STORAGE_WRITE_ERROR: 'Gagal menyimpan data. Perubahan mungkin hilang saat halaman ditutup.',
  STORAGE_CORRUPT: 'Data tersimpan rusak. Menggunakan data kosong.',
};
