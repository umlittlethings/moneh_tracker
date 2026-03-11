/**
 * Notification — Toast notifikasi sukses/error/warning dengan auto-dismiss.
 *
 * @param {Object} props
 * @param {string} props.message - Pesan notifikasi
 * @param {'success'|'error'|'warning'} props.type - Tipe notifikasi
 * @param {Function} props.onClose - Callback saat notifikasi ditutup
 */
import { useEffect } from 'react';
import styles from './Notification.module.css';

const AUTO_DISMISS_MS = 3000;

const Notification = ({ message, type, onClose }) => {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      onClose();
    }, AUTO_DISMISS_MS);

    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const typeClass = styles[`notification--${type}`] || '';

  return (
    <div
      className={`${styles['notification']} ${typeClass}`}
      role="alert"
      aria-live="assertive"
    >
      <span className={styles['notification__message']}>{message}</span>
      <button
        className={styles['notification__close']}
        onClick={onClose}
        aria-label="Tutup notifikasi"
        type="button"
      >
        ×
      </button>
    </div>
  );
};

export default Notification;
