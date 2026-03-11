/**
 * Redux slice untuk manajemen kategori transaksi.
 * Kategori default "Lainnya" selalu ada di initial state.
 */

import { createSlice } from '@reduxjs/toolkit';
import { DEFAULT_CATEGORY } from '../../utils/constants';

const initialState = {
  items: [{ ...DEFAULT_CATEGORY }],
  loading: false,
  error: null,
};

const categorySlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    addCategoryRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    addCategorySuccess: (state, action) => {
      state.loading = false;
      state.items.push(action.payload);
    },
    addCategoryFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    deleteCategoryRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    deleteCategorySuccess: (state, action) => {
      state.loading = false;
      state.items = state.items.filter((c) => c.id !== action.payload);
    },
    deleteCategoryFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    loadCategoriesSuccess: (state, action) => {
      state.items = action.payload;
      state.loading = false;
    },
  },
});

export const {
  addCategoryRequest,
  addCategorySuccess,
  addCategoryFailure,
  deleteCategoryRequest,
  deleteCategorySuccess,
  deleteCategoryFailure,
  loadCategoriesSuccess,
} = categorySlice.actions;

// --- Selectors ---

export const selectAllCategories = (state) => state.categories.items;

export const selectCategoryById = (state, id) =>
  state.categories.items.find((c) => c.id === id) || null;

export const selectCategoryLoading = (state) => state.categories.loading;

export const selectCategoryError = (state) => state.categories.error;

export default categorySlice.reducer;
