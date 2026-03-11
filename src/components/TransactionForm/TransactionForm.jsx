/**
 * TransactionForm — Form input transaksi (tambah/edit).
 *
 * @param {Object} props
 * @param {Object|null} props.initialData - Data transaksi untuk mode edit, null untuk tambah
 * @param {Array<{id: string, name: string}>} props.categories - Daftar kategori
 * @param {Function} props.onSubmit - Callback saat form disubmit dengan data valid
 * @param {Function} props.onCancel - Callback saat form dibatalkan
 * @param {boolean} props.isLoading - Apakah sedang proses simpan
 * @param {string|null} props.error - Pesan error dari server/saga
 */
import { useState, useEffect } from 'react';
import { TRANSACTION_TYPES } from '../../utils/constants';
import { validateTransaction } from '../../utils/validators';
import styles from './TransactionForm.module.css';

const INITIAL_FORM = {
  type: TRANSACTION_TYPES.EXPENSE,
  amount: '',
  categoryId: '',
  date: '',
  note: '',
};

const TransactionForm = ({ initialData, categories, onSubmit, onCancel, isLoading, error }) => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});

  const isEdit = initialData !== null && initialData !== undefined;

  useEffect(() => {
    if (isEdit) {
      setForm({
        type: initialData.type || TRANSACTION_TYPES.EXPENSE,
        amount: initialData.amount || '',
        categoryId: initialData.categoryId || '',
        date: initialData.date || '',
        note: initialData.note || '',
      });
      setFieldErrors({});
    } else {
      setForm(INITIAL_FORM);
      setFieldErrors({});
    }
  }, [initialData, isEdit]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const amount = Number(form.amount);
    const data = {
      type: form.type,
      amount,
      categoryId: form.categoryId,
      date: form.date,
      note: form.note.trim(),
    };

    const { isValid, errors } = validateTransaction(data);
    if (!isValid) {
      setFieldErrors(errors);
      return;
    }

    if (isEdit) {
      onSubmit({ ...data, id: initialData.id });
    } else {
      onSubmit(data);
    }
  };

  const inputClass = (field) =>
    fieldErrors[field]
      ? `${styles['form__input']} ${styles['form__input--error']}`
      : styles['form__input'];

  const selectClass = (field) =>
    fieldErrors[field]
      ? `${styles['form__select']} ${styles['form__select--error']}`
      : styles['form__select'];

  return (
    <form className={styles['form']} onSubmit={handleSubmit} noValidate>
      <h2 className={styles['form__title']}>
        {isEdit ? 'Edit Transaksi' : 'Tambah Transaksi'}
      </h2>

      {error && <p className={styles['form__error']}>{error}</p>}

      <div className={styles['form__group']}>
        <span className={styles['form__label']}>Tipe</span>
        <div className={styles['form__type-group']}>
          <button
            type="button"
            className={`${styles['form__type-btn']} ${
              form.type === TRANSACTION_TYPES.INCOME
                ? styles['form__type-btn--income-active']
                : ''
            }`}
            onClick={() => handleChange('type', TRANSACTION_TYPES.INCOME)}
          >
            Income
          </button>
          <button
            type="button"
            className={`${styles['form__type-btn']} ${
              form.type === TRANSACTION_TYPES.EXPENSE
                ? styles['form__type-btn--expense-active']
                : ''
            }`}
            onClick={() => handleChange('type', TRANSACTION_TYPES.EXPENSE)}
          >
            Expense
          </button>
        </div>
        {fieldErrors.type && <span className={styles['form__error']}>{fieldErrors.type}</span>}
      </div>

      <div className={styles['form__group']}>
        <label className={styles['form__label']} htmlFor="tf-amount">Jumlah</label>
        <input
          id="tf-amount"
          type="number"
          className={inputClass('amount')}
          value={form.amount}
          onChange={(e) => handleChange('amount', e.target.value)}
          placeholder="0"
          min="1"
          aria-invalid={!!fieldErrors.amount}
        />
        {fieldErrors.amount && <span className={styles['form__error']}>{fieldErrors.amount}</span>}
      </div>

      <div className={styles['form__group']}>
        <label className={styles['form__label']} htmlFor="tf-category">Kategori</label>
        <select
          id="tf-category"
          className={selectClass('category')}
          value={form.categoryId}
          onChange={(e) => handleChange('categoryId', e.target.value)}
          aria-invalid={!!fieldErrors.category}
        >
          <option value="">Pilih kategori</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        {fieldErrors.category && <span className={styles['form__error']}>{fieldErrors.category}</span>}
      </div>

      <div className={styles['form__group']}>
        <label className={styles['form__label']} htmlFor="tf-date">Tanggal</label>
        <input
          id="tf-date"
          type="date"
          className={inputClass('date')}
          value={form.date}
          onChange={(e) => handleChange('date', e.target.value)}
          aria-invalid={!!fieldErrors.date}
        />
        {fieldErrors.date && <span className={styles['form__error']}>{fieldErrors.date}</span>}
      </div>

      <div className={styles['form__group']}>
        <label className={styles['form__label']} htmlFor="tf-note">Catatan (opsional)</label>
        <input
          id="tf-note"
          type="text"
          className={styles['form__input']}
          value={form.note}
          onChange={(e) => handleChange('note', e.target.value)}
          placeholder="Catatan transaksi"
        />
      </div>

      <div className={styles['form__actions']}>
        {isEdit && (
          <button
            type="button"
            className={`${styles['form__btn']} ${styles['form__btn--cancel']}`}
            onClick={onCancel}
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          className={`${styles['form__btn']} ${styles['form__btn--submit']}`}
          disabled={isLoading}
        >
          {isLoading ? 'Menyimpan...' : 'Simpan'}
        </button>
      </div>
    </form>
  );
};

export default TransactionForm;
