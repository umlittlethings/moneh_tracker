/**
 * Fungsi helper untuk kalkulasi tanggal di aplikasi Money Tracker.
 * Semua fungsi adalah pure functions kecuali generateId yang menggunakan crypto/Date.
 */

/**
 * Mengembalikan hari terakhir dari bulan tertentu.
 * @param {number} year - Tahun
 * @param {number} month - Bulan (0-11, konvensi JS Date)
 * @returns {number} Hari terakhir bulan tersebut (28-31)
 */
const getLastDayOfMonth = (year, month) => {
  return new Date(year, month + 1, 0).getDate();
};

/**
 * Mengembalikan tanggal gajian yang valid untuk bulan tertentu.
 * Jika paydayDate melebihi jumlah hari di bulan tersebut, gunakan hari terakhir.
 * @param {number} paydayDate - Tanggal gajian (1-31)
 * @param {number} year - Tahun
 * @param {number} month - Bulan (0-11)
 * @returns {number} Tanggal gajian yang valid untuk bulan tersebut
 */
const clampPayday = (paydayDate, year, month) => {
  const lastDay = getLastDayOfMonth(year, month);
  return Math.min(paydayDate, lastDay);
};

/**
 * Menghitung tanggal gajian berikutnya dari hari ini.
 * Handle edge case: payday 31 di bulan yang hanya punya 28-30 hari.
 * @param {number} paydayDate - Tanggal gajian (1-31)
 * @returns {Date} Date object tanggal gajian berikutnya
 */
export const getNextPaydayDate = (paydayDate) => {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  const currentDay = today.getDate();

  const clampedThisMonth = clampPayday(paydayDate, currentYear, currentMonth);

  if (currentDay <= clampedThisMonth) {
    return new Date(currentYear, currentMonth, clampedThisMonth);
  }

  const nextMonth = currentMonth + 1;
  const nextYear = nextMonth > 11 ? currentYear + 1 : currentYear;
  const normalizedMonth = nextMonth > 11 ? 0 : nextMonth;
  const clampedNextMonth = clampPayday(paydayDate, nextYear, normalizedMonth);

  return new Date(nextYear, normalizedMonth, clampedNextMonth);
};

/**
 * Menghitung jumlah hari dari hari ini ke tanggal gajian berikutnya.
 * Jika hari ini adalah tanggal gajian, return 0.
 * Hasil selalu antara 0-30.
 * @param {number} paydayDate - Tanggal gajian (1-31)
 * @returns {number} Jumlah hari menuju gajian berikutnya (0-30)
 */
export const getDaysUntilPayday = (paydayDate) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const nextPayday = getNextPaydayDate(paydayDate);
  nextPayday.setHours(0, 0, 0, 0);

  const diffMs = nextPayday.getTime() - today.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  return Math.max(0, Math.min(diffDays, 30));
};

/**
 * Memfilter transaksi berdasarkan bulan dan tahun.
 * @param {Array<{date: string}>} transactions - Array transaksi dengan field date (YYYY-MM-DD)
 * @param {number} month - Bulan (0-11, konvensi JS Date)
 * @param {number} year - Tahun
 * @returns {Array} Transaksi yang jatuh di bulan dan tahun yang diberikan
 */
export const filterTransactionsByMonth = (transactions, month, year) => {
  if (!Array.isArray(transactions)) {
    return [];
  }

  return transactions.filter((transaction) => {
    if (!transaction || !transaction.date) {
      return false;
    }

    const parts = transaction.date.split('-');
    const txYear = parseInt(parts[0], 10);
    const txMonth = parseInt(parts[1], 10) - 1;

    return txYear === year && txMonth === month;
  });
};

/**
 * Mengembalikan bulan dan tahun saat ini.
 * @returns {{ month: number, year: number }} month 0-11, year 4 digit
 */
export const getCurrentMonth = () => {
  const now = new Date();
  return { month: now.getMonth(), year: now.getFullYear() };
};

/**
 * Menghasilkan ID unik.
 * Menggunakan crypto.randomUUID() dengan fallback ke Date.now + Math.random.
 * @returns {string} ID unik
 */
export const generateId = () => {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // Fallback di bawah
  }
  return Date.now().toString(36) + Math.random().toString(36);
};
