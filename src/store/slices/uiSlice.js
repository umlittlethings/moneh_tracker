/**
 * Redux slice untuk state UI global.
 * Mengelola notifikasi, dialog konfirmasi, dan tab aktif.
 */

import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  notification: {
    message: null,
    type: null,
  },
  confirmDialog: {
    isOpen: false,
    message: '',
    onConfirmAction: null,
    payload: null,
  },
  activeTab: 'transactions',
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showNotification: (state, action) => {
      state.notification.message = action.payload.message;
      state.notification.type = action.payload.type;
    },
    clearNotification: (state) => {
      state.notification.message = null;
      state.notification.type = null;
    },
    openConfirmDialog: (state, action) => {
      state.confirmDialog.isOpen = true;
      state.confirmDialog.message = action.payload.message;
      state.confirmDialog.onConfirmAction = action.payload.onConfirmAction;
      state.confirmDialog.payload = action.payload.payload || null;
    },
    closeConfirmDialog: (state) => {
      state.confirmDialog.isOpen = false;
      state.confirmDialog.message = '';
      state.confirmDialog.onConfirmAction = null;
      state.confirmDialog.payload = null;
    },
    confirmDialogAction: () => {
      // Saga akan menangani dispatch action konfirmasi
      // Reducer ini hanya sebagai trigger
    },
    setActiveTab: (state, action) => {
      state.activeTab = action.payload;
    },
  },
});

export const {
  showNotification,
  clearNotification,
  openConfirmDialog,
  closeConfirmDialog,
  confirmDialogAction,
  setActiveTab,
} = uiSlice.actions;

// --- Selectors ---

export const selectNotification = (state) => state.ui.notification;

export const selectConfirmDialog = (state) => state.ui.confirmDialog;

export const selectActiveTab = (state) => state.ui.activeTab;

export default uiSlice.reducer;
