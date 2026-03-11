/**
 * TransactionItem — Satu baris transaksi dalam daftar.
 *
 * @param {Object} props
 * @param {Object} props.transaction - Objek transaksi
 * @param {string} props.categoryName - Nama kategori transaksi
 * @param {Function} props.onEdit - Callback saat tombol edit ditekan
 * @param {Function} props.onDelete - Callback saat tombol hapus ditekan
 */
import { TRANSACTION_TYPES } from '../../utils/constants';
import { formatRupiah, formatShortDate } from '../../utils/formatters';
import styles from './TransactionList.module.css';

const TransactionItem = ({ transaction, categoryName, onEdit, onDelete }) => {
  const isIncome = transaction.type === TRANSACTION_TYPES.INCOME;
  const typeLabel = isIncome ? 'Income' : 'Expense';

  const amountClass = isIncome
    ? `${styles['item__amount']} ${styles['item__amount--income']}`
    : `${styles['item__amount']} ${styles['item__amount--expense']}`;

  const typeClass = isIncome
    ? `${styles['item__type']} ${styles['item__type--income']}`
    : `${styles['item__type']} ${styles['item__type--expense']}`;

  const handleEdit = () => onEdit(transaction);
  const handleDelete = () => onDelete(transaction.id);

  return (
    <li className={styles['item']}>
      <div className={styles['item__main']}>
        <span className={typeClass}>{typeLabel}</span>
        <span className={amountClass}>
          {isIncome ? '+' : '-'}{formatRupiah(transaction.amount)}
        </span>
      </div>
      <div className={styles['item__details']}>
        <span className={styles['item__category']}>{categoryName}</span>
        <span className={styles['item__date']}>
          {formatShortDate(transaction.date)}
        </span>
        {transaction.note && (
          <span className={styles['item__note']}>{transaction.note}</span>
        )}
      </div>
      <div className={styles['item__actions']}>
        <button
          type="button"
          className={`${styles['item__btn']} ${styles['item__btn--edit']}`}
          onClick={handleEdit}
          aria-label={`Edit transaksi ${typeLabel} ${formatRupiah(transaction.amount)}`}
        >
          Edit
        </button>
        <button
          type="button"
          className={`${styles['item__btn']} ${styles['item__btn--delete']}`}
          onClick={handleDelete}
          aria-label={`Hapus transaksi ${typeLabel} ${formatRupiah(transaction.amount)}`}
        >
          Hapus
        </button>
      </div>
    </li>
  );
};

export default TransactionItem;
