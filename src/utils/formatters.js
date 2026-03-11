/**
 * Utility functions untuk formatting angka dan tanggal.
 * Semua fungsi bersifat pure — tidak ada side effects.
 */

/**
 * Memformat angka menjadi format mata uang Rupiah Indonesia.
 * Menggunakan Intl.NumberFormat('id-ID') untuk pemisah ribuan titik.
 *
 * @param {number} amount - Jumlah dalam angka
 * @returns {string} String mata uang yang sudah diformat, contoh: "Rp 1.500.000"
 *
 * @example
 * formatRupiah(1500000)  // "Rp 1.500.000"
 * formatRupiah(-50000)   // "-Rp 50.000"
 * formatRupiah(0)        // "Rp 0"
 * formatRupiah(null)     // "Rp 0"
 */
export const formatRupiah = (amount) => {
  const safeAmount = toSafeNumber(amount);

  const formatter = new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });

  return formatter.format(safeAmount);
};

/**
 * Memformat string tanggal menjadi format panjang Indonesia.
 * Contoh output: "25 Juli 2025"
 *
 * @param {string} dateString - Tanggal dalam format ISO (YYYY-MM-DD)
 * @returns {string} Tanggal dalam format "DD NamaBulan YYYY", atau string kosong jika tidak valid
 *
 * @example
 * formatDate('2025-07-25')  // "25 Juli 2025"
 * formatDate('2025-01-01')  // "1 Januari 2025"
 */
export const formatDate = (dateString) => {
  const date = parseDate(dateString);
  if (!date) return '';

  const formatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return formatter.format(date);
};

/**
 * Memformat string tanggal menjadi format pendek Indonesia.
 * Contoh output: "25 Jul"
 *
 * @param {string} dateString - Tanggal dalam format ISO (YYYY-MM-DD)
 * @returns {string} Tanggal dalam format "DD NamaBulanPendek", atau string kosong jika tidak valid
 *
 * @example
 * formatShortDate('2025-07-25')  // "25 Jul"
 * formatShortDate('2025-01-01')  // "1 Jan"
 */
export const formatShortDate = (dateString) => {
  const date = parseDate(dateString);
  if (!date) return '';

  const formatter = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  });

  return formatter.format(date);
};

/**
 * Mengkonversi input menjadi angka yang aman.
 * Mengembalikan 0 untuk null, undefined, NaN, dan non-number.
 *
 * @param {*} value - Nilai yang akan dikonversi
 * @returns {number} Angka yang aman (0 jika input tidak valid)
 */
const toSafeNumber = (value) => {
  if (value === null || value === undefined) return 0;
  const num = Number(value);
  return Number.isNaN(num) ? 0 : num;
};

/**
 * Mem-parse string tanggal menjadi objek Date yang valid.
 * Mengembalikan null jika input tidak valid.
 *
 * @param {string} dateString - String tanggal untuk di-parse
 * @returns {Date|null} Objek Date atau null jika tidak valid
 */
const parseDate = (dateString) => {
  if (!dateString || typeof dateString !== 'string') return null;
  const date = new Date(dateString);
  return Number.isNaN(date.getTime()) ? null : date;
};
