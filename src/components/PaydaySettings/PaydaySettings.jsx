/**
 * PaydaySettings — Input tanggal gajian + info countdown.
 *
 * @param {Object} props
 * @param {number|null} props.paydayDate - Tanggal gajian (1-31) atau null
 * @param {number|null} props.daysUntil - Jumlah hari menuju gajian berikutnya
 * @param {string|null} props.nextPayday - Tanggal gajian berikutnya dalam format readable
 * @param {Function} props.onSave - Callback saat tanggal gajian disimpan
 * @param {boolean} props.isLoading - Apakah sedang proses simpan
 * @param {string|null} props.error - Pesan error dari saga
 */
import { useState, useEffect } from 'react';
import { validatePaydayDate } from '../../utils/validators';
import styles from './PaydaySettings.module.css';

const PaydaySettings = ({ paydayDate, daysUntil, nextPayday, onSave, isLoading, error }) => {
  const [inputValue, setInputValue] = useState('');
  const [fieldError, setFieldError] = useState(null);

  useEffect(() => {
    if (paydayDate !== null && paydayDate !== undefined) {
      setInputValue(String(paydayDate));
    }
  }, [paydayDate]);

  const handleChange = (e) => {
    setInputValue(e.target.value);
    if (fieldError) setFieldError(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const dateNum = Number(inputValue);
    const { isValid, error: validationError } = validatePaydayDate(dateNum);

    if (!isValid) {
      setFieldError(validationError);
      return;
    }

    onSave(dateNum);
    setFieldError(null);
  };

  const displayError = fieldError || error;

  return (
    <div className={styles['settings']}>
      <h2 className={styles['settings__title']}>Tanggal Gajian</h2>

      <form className={styles['settings__form']} onSubmit={handleSubmit}>
        <label className={styles['settings__label']} htmlFor="payday-input">
          Tanggal gajian (1-31)
        </label>
        <div className={styles['settings__input-row']}>
          <input
            id="payday-input"
            type="number"
            className={styles['settings__input']}
            value={inputValue}
            onChange={handleChange}
            placeholder="25"
            min="1"
            max="31"
            aria-invalid={!!displayError}
            disabled={isLoading}
          />
          <button
            type="submit"
            className={styles['settings__save-btn']}
            disabled={isLoading}
          >
            {isLoading ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>

      {displayError && (
        <p className={styles['settings__error']}>{displayError}</p>
      )}

      {paydayDate !== null && daysUntil !== null && (
        <div className={styles['settings__info']}>
          <div className={styles['settings__countdown']}>
            <span className={styles['settings__countdown-number']}>
              {daysUntil}
            </span>
            <span className={styles['settings__countdown-label']}>
              hari menuju gajian
            </span>
          </div>
          {nextPayday && (
            <p className={styles['settings__next-date']}>
              Gajian berikutnya: {nextPayday}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default PaydaySettings;
