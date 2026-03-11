/**
 * DashboardPage — Halaman utama Money Tracker.
 * Container yang menghubungkan Redux state dengan komponen presentational.
 * Tab: Transaksi, Kategori, Pengaturan.
 */
import { useCallback, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';

import BalanceSummary from '../../components/BalanceSummary';
import MonthPicker from '../../components/MonthPicker';
import MonthlySummary from '../../components/MonthlySummary';
import TransactionFilter from '../../components/TransactionFilter';
import TransactionForm from '../../components/TransactionForm/TransactionForm';
import TransactionList from '../../components/TransactionList';
import CategoryManager from '../../components/CategoryManager';
import PaydaySettings from '../../components/PaydaySettings';
import ConfirmDialog from '../../components/ConfirmDialog';
import Notification from '../../components/Notification';

import {
  addTransactionRequest,
  editTransactionRequest,
  deleteTransactionRequest,
  setFilter,
  setEditingTransaction,
  selectFilteredTransactions,
  selectTransactionFilter,
  selectTransactionSaveLoading,
  selectTransactionSaveError,
  selectBalance,
  selectTotalIncome,
  selectTotalExpense,
  selectMonthlyIncome,
  selectMonthlyExpense,
  selectMonthlyBalance,
  selectEditingTransaction,
} from '../../store/slices/transactionSlice';

import {
  addCategoryRequest,
  deleteCategoryRequest,
  selectAllCategories,
  selectCategoryLoading,
  selectCategoryError,
} from '../../store/slices/categorySlice';

import {
  setPaydayRequest,
  selectPaydayDate,
  selectPaydayLoading,
  selectPaydayError,
  selectDaysUntilPayday,
  selectNextPaydayFormatted,
} from '../../store/slices/paydaySlice';

import {
  showNotification,
  clearNotification,
  openConfirmDialog,
  closeConfirmDialog,
  setActiveTab,
  selectNotification,
  selectConfirmDialog,
  selectActiveTab,
} from '../../store/slices/uiSlice';

import styles from './DashboardPage.module.css';

const TABS = [
  { id: 'transactions', label: 'Transaksi' },
  { id: 'categories', label: 'Kategori' },
  { id: 'settings', label: 'Pengaturan' },
];

const DashboardPage = () => {
  const dispatch = useDispatch();

  // Transaction selectors
  const filteredTransactions = useSelector(selectFilteredTransactions);
  const filter = useSelector(selectTransactionFilter);
  const saveLoading = useSelector(selectTransactionSaveLoading);
  const saveError = useSelector(selectTransactionSaveError);
  const balance = useSelector(selectBalance);
  const totalIncome = useSelector(selectTotalIncome);
  const totalExpense = useSelector(selectTotalExpense);
  const monthlyIncome = useSelector(selectMonthlyIncome);
  const monthlyExpense = useSelector(selectMonthlyExpense);
  const monthlyBalance = useSelector(selectMonthlyBalance);
  const editingTransaction = useSelector(selectEditingTransaction);

  // Category selectors
  const categories = useSelector(selectAllCategories);
  const categoryLoading = useSelector(selectCategoryLoading);
  const categoryError = useSelector(selectCategoryError);

  // Payday selectors
  const paydayDate = useSelector(selectPaydayDate);
  const paydayLoading = useSelector(selectPaydayLoading);
  const paydayError = useSelector(selectPaydayError);
  const daysUntilPayday = useSelector(selectDaysUntilPayday);
  const nextPaydayFormatted = useSelector(selectNextPaydayFormatted);

  // UI selectors
  const notification = useSelector(selectNotification);
  const confirmDialog = useSelector(selectConfirmDialog);
  const activeTab = useSelector(selectActiveTab);

  // Enrich transactions with categoryName for TransactionList
  const enrichedTransactions = useMemo(() => {
    const categoryMap = {};
    categories.forEach((cat) => {
      categoryMap[cat.id] = cat.name;
    });
    return filteredTransactions.map((tx) => ({
      ...tx,
      categoryName: categoryMap[tx.categoryId] || '',
    }));
  }, [filteredTransactions, categories]);

  // ---- Transaction handlers ----

  const handleTransactionSubmit = useCallback((data) => {
    if (data.id) {
      dispatch(editTransactionRequest(data));
    } else {
      dispatch(addTransactionRequest(data));
    }
    dispatch(setEditingTransaction(null));
  }, [dispatch]);

  const handleTransactionEdit = useCallback((transaction) => {
    dispatch(setEditingTransaction(transaction));
  }, [dispatch]);

  const handleTransactionDelete = useCallback((id) => {
    dispatch(openConfirmDialog({
      message: 'Apakah Anda yakin ingin menghapus transaksi ini?',
      onConfirmAction: deleteTransactionRequest.type,
      payload: id,
    }));
  }, [dispatch]);

  const handleTransactionCancel = useCallback(() => {
    dispatch(setEditingTransaction(null));
  }, [dispatch]);

  const handleFilterChange = useCallback((newFilter) => {
    dispatch(setFilter(newFilter));
  }, [dispatch]);

  const handleMonthChange = useCallback(({ month, year }) => {
    dispatch(setFilter({ month, year }));
  }, [dispatch]);

  // ---- Category handlers ----

  const handleCategoryAdd = useCallback((name) => {
    dispatch(addCategoryRequest(name));
  }, [dispatch]);

  const handleCategoryDelete = useCallback((id) => {
    dispatch(openConfirmDialog({
      message: 'Apakah Anda yakin ingin menghapus kategori ini?',
      onConfirmAction: deleteCategoryRequest.type,
      payload: id,
    }));
  }, [dispatch]);

  // ---- Payday handlers ----

  const handlePaydaySave = useCallback((date) => {
    dispatch(setPaydayRequest(date));
  }, [dispatch]);

  // ---- UI handlers ----

  const handleTabChange = useCallback((tabId) => {
    dispatch(setActiveTab(tabId));
  }, [dispatch]);

  const handleNotificationClose = useCallback(() => {
    dispatch(clearNotification());
  }, [dispatch]);

  const handleConfirmDialogConfirm = useCallback(() => {
    const { onConfirmAction, payload } = confirmDialog;
    if (onConfirmAction) {
      dispatch({ type: onConfirmAction, payload });
    }
    dispatch(closeConfirmDialog());
  }, [dispatch, confirmDialog]);

  const handleConfirmDialogCancel = useCallback(() => {
    dispatch(closeConfirmDialog());
  }, [dispatch]);

  // ---- Render helpers ----

  const renderTransactionsTab = () => (
    <>
      <BalanceSummary
        balance={balance}
        totalIncome={totalIncome}
        totalExpense={totalExpense}
        isNegative={balance < 0}
      />
      <MonthPicker
        month={filter.month}
        year={filter.year}
        onChange={handleMonthChange}
      />
      <MonthlySummary
        monthlyIncome={monthlyIncome}
        monthlyExpense={monthlyExpense}
        monthlyBalance={monthlyBalance}
      />
      <TransactionFilter
        filter={filter}
        categories={categories}
        onFilterChange={handleFilterChange}
      />
      <TransactionForm
        initialData={editingTransaction}
        categories={categories}
        onSubmit={handleTransactionSubmit}
        onCancel={handleTransactionCancel}
        isLoading={saveLoading}
        error={saveError}
      />
      <TransactionList
        transactions={enrichedTransactions}
        onEdit={handleTransactionEdit}
        onDelete={handleTransactionDelete}
      />
    </>
  );

  const renderCategoriesTab = () => (
    <CategoryManager
      categories={categories}
      onAdd={handleCategoryAdd}
      onDelete={handleCategoryDelete}
      isLoading={categoryLoading}
      error={categoryError}
    />
  );

  const renderSettingsTab = () => (
    <PaydaySettings
      paydayDate={paydayDate}
      daysUntil={daysUntilPayday}
      nextPayday={nextPaydayFormatted}
      onSave={handlePaydaySave}
      isLoading={paydayLoading}
      error={paydayError}
    />
  );

  return (
    <div className={styles['dashboard']}>
      <header className={styles['dashboard__header']}>
        <h1 className={styles['dashboard__title']}>Money Tracker</h1>
      </header>

      <nav className={styles['dashboard__tabs']} aria-label="Tab navigasi">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`${styles['dashboard__tab']} ${
              activeTab === tab.id ? styles['dashboard__tab--active'] : ''
            }`}
            onClick={() => handleTabChange(tab.id)}
            aria-selected={activeTab === tab.id}
            role="tab"
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className={styles['dashboard__content']} role="tabpanel">
        {activeTab === 'transactions' && renderTransactionsTab()}
        {activeTab === 'categories' && renderCategoriesTab()}
        {activeTab === 'settings' && renderSettingsTab()}
      </main>

      <Notification
        message={notification.message}
        type={notification.type}
        onClose={handleNotificationClose}
      />

      <ConfirmDialog
        isOpen={confirmDialog.isOpen}
        message={confirmDialog.message}
        onConfirm={handleConfirmDialogConfirm}
        onCancel={handleConfirmDialogCancel}
      />
    </div>
  );
};

export default DashboardPage;
