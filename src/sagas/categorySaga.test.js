/**
 * Property-based test untuk proteksi hapus kategori.
 * Feature: money-tracker, Property 10: Kategori hanya bisa dihapus
 * jika tidak digunakan oleh transaksi manapun.
 * Validates: Requirements 5.4, 5.5
 */

import { describe, it, expect } from '@jest/globals';
import * as fc from 'fast-check';
import { expectSaga } from 'redux-saga-test-plan';
import * as matchers from 'redux-saga-test-plan/matchers';
import { deleteCategorySaga } from './categorySaga';
import {
  deleteCategoryRequest,
  deleteCategorySuccess,
  deleteCategoryFailure,
  selectAllCategories,
} from '../store/slices/categorySlice';
import {
  selectAllTransactions,
} from '../store/slices/transactionSlice';
import { showNotification } from '../store/slices/uiSlice';
import { saveCategoriesToStorage } from './storageSaga';
import {
  ERROR_MESSAGES,
  DEFAULT_CATEGORY,
  TRANSACTION_TYPES,
} from '../utils/constants';

// --- Arbitrary generators ---

const categoryIdArb = fc.uuid();

const categoryArb = fc.record({
  id: categoryIdArb,
  name: fc.string({ minLength: 1, maxLength: 50 }),
});

const transactionArb = (categoryId) => fc.record({
  id: fc.uuid(),
  type: fc.constantFrom(TRANSACTION_TYPES.INCOME, TRANSACTION_TYPES.EXPENSE),
  amount: fc.double({ min: 0.01, max: 1e9, noNaN: true }),
  categoryId: fc.constant(categoryId),
  date: fc.date({
    min: new Date('2000-01-01'),
    max: new Date('2099-12-31'),
  }).map((d) => d.toISOString().split('T')[0]),
  note: fc.string({ maxLength: 200 }),
  createdAt: fc.date({
    min: new Date('2000-01-01'),
    max: new Date('2099-12-31'),
  }).map((d) => d.toISOString()),
});

describe('Property 10: Kategori hanya bisa dihapus jika tidak digunakan oleh transaksi manapun', () => {
  it('hapus kategori yang TIDAK digunakan transaksi harus berhasil', async () => {
    await fc.assert(
      fc.asyncProperty(categoryArb, async (category) => {
        const cat = { ...category, id: `custom-${category.id}` };
        const transactions = [];

        await expectSaga(deleteCategorySaga, deleteCategoryRequest(cat.id))
          .provide([
            [matchers.select(selectAllTransactions), transactions],
            [matchers.select(selectAllCategories), [{ ...DEFAULT_CATEGORY }]],
            [matchers.call.fn(saveCategoriesToStorage), undefined],
          ])
          .put(deleteCategorySuccess(cat.id))
          .not.put.actionType(deleteCategoryFailure.type)
          .run();
      }),
      { numRuns: 100 }
    );
  });

  it('hapus kategori yang DIGUNAKAN transaksi harus ditolak', async () => {
    await fc.assert(
      fc.asyncProperty(
        categoryArb.chain((cat) =>
          fc.tuple(
            fc.constant({ ...cat, id: `custom-${cat.id}` }),
            fc.array(transactionArb(`custom-${cat.id}`), { minLength: 1, maxLength: 5 })
          )
        ),
        async ([category, transactions]) => {
          const categories = [{ ...DEFAULT_CATEGORY }, category];

          await expectSaga(deleteCategorySaga, deleteCategoryRequest(category.id))
            .provide([
              [matchers.select(selectAllTransactions), transactions],
              [matchers.select(selectAllCategories), categories],
            ])
            .put(deleteCategoryFailure(ERROR_MESSAGES.CATEGORY_IN_USE))
            .put(showNotification({
              message: ERROR_MESSAGES.CATEGORY_IN_USE,
              type: 'error',
            }))
            .not.put(deleteCategorySuccess(category.id))
            .run();
        }
      ),
      { numRuns: 100 }
    );
  });

  it('hapus kategori default "Lainnya" harus selalu ditolak', async () => {
    await expectSaga(deleteCategorySaga, deleteCategoryRequest(DEFAULT_CATEGORY.id))
      .put(deleteCategoryFailure(ERROR_MESSAGES.CATEGORY_DEFAULT_DELETE))
      .not.put(deleteCategorySuccess(DEFAULT_CATEGORY.id))
      .run();
  });
});
