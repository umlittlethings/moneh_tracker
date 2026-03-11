/**
 * MonthlySummary — Kartu ringkasan bulan terpilih.
 *
 * @param {Object} props
 * @param {number} props.monthlyIncome - Total income bulan terpilih
 * @param {number} props.monthlyExpense - Total expense bulan terpilih
 * @param {number} props.monthlyBalance - Selisih income - expense bulan terpilih
 */
import { formatRupiah } from '../../utils/formatters';
import styles from './MonthlySummary.module.css';

const MonthlySummary = ({ monthlyIncome, monthlyExpense, monthlyBalance }) => {
  const balanceClass = monthlyBalance < 0
    ? `${styles['summary__value']} ${styles['summary__value--negative']}`
    : styles['summary__value'];

  return (
    <div className={styles['summary']}>
      <div className={styles['summary__item']}>
        <span className={styles['summary__label']}>Pemasukan</span>
        <span className={`${styles['summary__value']} ${styles['summary__value--income']}`}>
          {formatRupiah(monthlyIncome)}
        </span>
      </div>
      <div className={styles['summary__item']}>
        <span className={styles['summary__label']}>Pengeluaran</span>
        <span className={`${styles['summary__value']} ${styles['summary__value--expense']}`}>
          {formatRupiah(monthlyExpense)}
        </span>
      </div>
      <div className={styles['summary__item']}>
        <span className={styles['summary__label']}>Selisih</span>
        <span className={balanceClass}>
          {formatRupiah(monthlyBalance)}
        </span>
      </div>
    </div>
  );
};

export default MonthlySummary;
