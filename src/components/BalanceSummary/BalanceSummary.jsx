/**
 * BalanceSummary — Kartu saldo, total income, total expense.
 *
 * @param {Object} props
 * @param {number} props.balance - Saldo terkini
 * @param {number} props.totalIncome - Total pemasukan
 * @param {number} props.totalExpense - Total pengeluaran
 * @param {boolean} props.isNegative - Apakah saldo negatif
 */
import { formatRupiah } from '../../utils/formatters';
import styles from './BalanceSummary.module.css';

const BalanceSummary = ({ balance, totalIncome, totalExpense, isNegative }) => {
  const amountClass = isNegative
    ? `${styles['balance-summary__amount']} ${styles['balance-summary__amount--negative']}`
    : styles['balance-summary__amount'];

  return (
    <div className={styles['balance-summary']}>
      <span className={styles['balance-summary__label']}>Saldo</span>
      <span className={amountClass}>{formatRupiah(balance)}</span>

      <div className={styles['balance-summary__details']}>
        <div className={styles['balance-summary__detail']}>
          <span className={styles['balance-summary__detail-label']}>Pemasukan</span>
          <span className={styles['balance-summary__detail-amount']}>
            {formatRupiah(totalIncome)}
          </span>
        </div>
        <div className={styles['balance-summary__detail']}>
          <span className={styles['balance-summary__detail-label']}>Pengeluaran</span>
          <span className={styles['balance-summary__detail-amount']}>
            {formatRupiah(totalExpense)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default BalanceSummary;
