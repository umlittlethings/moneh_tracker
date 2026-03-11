/**
 * TransactionList — Render daftar transaksi menggunakan TransactionItem.
 *
 * @param {Object} props
 * @param {Array} props.transactions - Daftar transaksi (sudah terfilter & terurut)
 * @param {Function} props.onEdit - Callback saat tombol edit ditekan
 * @param {Function} props.onDelete - Callback saat tombol hapus ditekan
 */
import TransactionItem from './TransactionItem';
import styles from './TransactionList.module.css';

const TransactionList = ({ transactions, onEdit, onDelete }) => {
  if (!transactions || transactions.length === 0) {
    return (
      <p className={styles['list__empty']}>Belum ada transaksi</p>
    );
  }

  return (
    <ul className={styles['list']}>
      {transactions.map((tx) => (
        <TransactionItem
          key={tx.id}
          transaction={tx}
          categoryName={tx.categoryName || ''}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
};

export default TransactionList;
