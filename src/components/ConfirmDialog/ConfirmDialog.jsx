/**
 * ConfirmDialog — Modal konfirmasi hapus dengan focus trap.
 *
 * @param {Object} props
 * @param {boolean} props.isOpen - Apakah dialog terbuka
 * @param {string} props.message - Pesan konfirmasi
 * @param {Function} props.onConfirm - Callback saat user mengkonfirmasi
 * @param {Function} props.onCancel - Callback saat user membatalkan
 */
import { useEffect, useRef } from 'react';
import styles from './ConfirmDialog.module.css';

const ConfirmDialog = ({ isOpen, message, onConfirm, onCancel }) => {
  const cancelRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    if (isOpen && cancelRef.current) {
      cancelRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onCancel();
        return;
      }

      // Focus trap
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll(
          'button, [tabindex]:not([tabindex="-1"])'
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className={styles['overlay']} onClick={onCancel}>
      <div
        ref={dialogRef}
        className={styles['dialog']}
        role="dialog"
        aria-modal="true"
        aria-label="Konfirmasi"
        onClick={(e) => e.stopPropagation()}
      >
        <p className={styles['dialog__message']}>{message}</p>
        <div className={styles['dialog__actions']}>
          <button
            ref={cancelRef}
            className={`${styles['dialog__btn']} ${styles['dialog__btn--cancel']}`}
            onClick={onCancel}
            type="button"
          >
            Batal
          </button>
          <button
            className={`${styles['dialog__btn']} ${styles['dialog__btn--confirm']}`}
            onClick={onConfirm}
            type="button"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
