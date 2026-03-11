/**
 * CategoryManager — Input tambah kategori + daftar kategori dengan tombol hapus.
 *
 * @param {Object} props
 * @param {Array<{id: string, name: string}>} props.categories - Daftar kategori
 * @param {Function} props.onAdd - Callback saat kategori baru ditambahkan
 * @param {Function} props.onDelete - Callback saat kategori dihapus
 * @param {boolean} props.isLoading - Apakah sedang proses
 * @param {string|null} props.error - Pesan error dari saga
 */
import { useState } from 'react';
import { DEFAULT_CATEGORY } from '../../utils/constants';
import { validateCategory } from '../../utils/validators';
import styles from './CategoryManager.module.css';

const CategoryManager = ({ categories, onAdd, onDelete, isLoading, error }) => {
  const [name, setName] = useState('');
  const [fieldError, setFieldError] = useState(null);

  const handleChange = (e) => {
    setName(e.target.value);
    if (fieldError) setFieldError(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const { isValid, error: validationError } = validateCategory(
      name,
      categories
    );

    if (!isValid) {
      setFieldError(validationError);
      return;
    }

    onAdd(name.trim());
    setName('');
    setFieldError(null);
  };

  const displayError = fieldError || error;

  return (
    <div className={styles['manager']}>
      <h2 className={styles['manager__title']}>Kategori</h2>

      <form className={styles['manager__form']} onSubmit={handleSubmit}>
        <input
          type="text"
          className={styles['manager__input']}
          value={name}
          onChange={handleChange}
          placeholder="Nama kategori baru"
          aria-label="Nama kategori baru"
          aria-invalid={!!displayError}
          disabled={isLoading}
        />
        <button
          type="submit"
          className={styles['manager__add-btn']}
          disabled={isLoading}
        >
          Tambah
        </button>
      </form>

      {displayError && (
        <p className={styles['manager__error']}>{displayError}</p>
      )}

      <ul className={styles['manager__list']}>
        {categories.map((cat) => (
          <li key={cat.id} className={styles['manager__item']}>
            <span className={styles['manager__name']}>{cat.name}</span>
            {cat.id !== DEFAULT_CATEGORY.id && (
              <button
                type="button"
                className={styles['manager__delete-btn']}
                onClick={() => onDelete(cat.id)}
                disabled={isLoading}
                aria-label={`Hapus kategori ${cat.name}`}
              >
                Hapus
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default CategoryManager;
