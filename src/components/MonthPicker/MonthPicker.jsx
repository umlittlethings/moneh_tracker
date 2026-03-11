/**
 * MonthPicker — Selector bulan dan tahun.
 *
 * @param {Object} props
 * @param {number} props.month - Bulan terpilih (0-11)
 * @param {number} props.year - Tahun terpilih
 * @param {Function} props.onChange - Callback saat bulan/tahun berubah ({ month, year })
 */
import styles from './MonthPicker.module.css';

const BULAN_INDONESIA = [
  'Januari', 'Februari', 'Maret', 'April',
  'Mei', 'Juni', 'Juli', 'Agustus',
  'September', 'Oktober', 'November', 'Desember',
];

const MIN_YEAR = 2020;
const MAX_YEAR = 2035;

const buildYearOptions = () => {
  const years = [];
  for (let y = MIN_YEAR; y <= MAX_YEAR; y++) {
    years.push(y);
  }
  return years;
};

const MonthPicker = ({ month, year, onChange }) => {
  const handleMonthChange = (e) => {
    onChange({ month: Number(e.target.value), year });
  };

  const handleYearChange = (e) => {
    onChange({ month, year: Number(e.target.value) });
  };

  const handlePrev = () => {
    if (month === 0) {
      onChange({ month: 11, year: year - 1 });
    } else {
      onChange({ month: month - 1, year });
    }
  };

  const handleNext = () => {
    if (month === 11) {
      onChange({ month: 0, year: year + 1 });
    } else {
      onChange({ month: month + 1, year });
    }
  };

  return (
    <div className={styles['picker']}>
      <button
        type="button"
        className={styles['picker__nav']}
        onClick={handlePrev}
        aria-label="Bulan sebelumnya"
      >
        ‹
      </button>

      <div className={styles['picker__selects']}>
        <select
          className={styles['picker__select']}
          value={month}
          onChange={handleMonthChange}
          aria-label="Pilih bulan"
        >
          {BULAN_INDONESIA.map((nama, idx) => (
            <option key={idx} value={idx}>{nama}</option>
          ))}
        </select>

        <select
          className={styles['picker__select']}
          value={year}
          onChange={handleYearChange}
          aria-label="Pilih tahun"
        >
          {buildYearOptions().map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className={styles['picker__nav']}
        onClick={handleNext}
        aria-label="Bulan berikutnya"
      >
        ›
      </button>
    </div>
  );
};

export default MonthPicker;
