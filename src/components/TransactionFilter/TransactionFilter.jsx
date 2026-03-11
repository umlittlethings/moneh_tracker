/**
 * TransactionFilter — Dropdown filter tipe dan kategori transaksi.
 *
 * @param {Object} props
 * @param {Object} props.filter - Objek filter aktif { type, categoryId }
 * @param {Array<{id: string, name: string}>} props.categories - Daftar kategori
 * @param {Function} props.onFilterChange - Callback saat filter berubah
 */
import { FILTER_ALL, TRANSACTION_TYPES } from '../../utils/constants';
import styles from './TransactionFilter.module.css';

const TransactionFilter = ({ filter, categories, onFilterChange }) => {
  const handleTypeChange = (e) => {
    onFilterChange({ ...filter, type: e.target.value });
  };

  const handleCategoryChange = (e) => {
    onFilterChange({ ...filter, categoryId: e.target.value });
  };

  return (
    <div className={styles['filter']}>
      <div className={styles['filter__group']}>
        <label className={styles['filter__label']} htmlFor="filter-type">
          Tipe
        </label>
        <select
          id="filter-type"
          className={styles['filter__select']}
          value={filter.type || FILTER_ALL}
          onChange={handleTypeChange}
          aria-label="Filter tipe transaksi"
        >
          <option value={FILTER_ALL}>Semua</option>
          <option value={TRANSACTION_TYPES.INCOME}>Income</option>
          <option value={TRANSACTION_TYPES.EXPENSE}>Expense</option>
        </select>
      </div>

      <div className={styles['filter__group']}>
        <label className={styles['filter__label']} htmlFor="filter-category">
          Kategori
        </label>
        <select
          id="filter-category"
          className={styles['filter__select']}
          value={filter.categoryId || FILTER_ALL}
          onChange={handleCategoryChange}
          aria-label="Filter kategori"
        >
          <option value={FILTER_ALL}>Semua</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default TransactionFilter;
