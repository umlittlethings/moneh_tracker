/**
 * Root reducer yang menggabungkan semua slices.
 */

import { combineReducers } from '@reduxjs/toolkit';
import transactionReducer from './slices/transactionSlice';
import categoryReducer from './slices/categorySlice';
import paydayReducer from './slices/paydaySlice';
import uiReducer from './slices/uiSlice';

const rootReducer = combineReducers({
  transactions: transactionReducer,
  categories: categoryReducer,
  payday: paydayReducer,
  ui: uiReducer,
});

export default rootReducer;
