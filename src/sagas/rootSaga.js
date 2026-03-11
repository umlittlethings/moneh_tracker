/**
 * Root saga yang menggabungkan semua saga watchers.
 * Daftarkan initAppSaga, transactionSaga, categorySaga, paydaySaga.
 */

import { all, call } from 'redux-saga/effects';
import { initAppSaga } from './storageSaga';
import transactionSaga from './transactionSaga';
import categorySaga from './categorySaga';
import paydaySaga from './paydaySaga';

export default function* rootSaga() {
  yield call(initAppSaga);
  yield all([
    transactionSaga(),
    categorySaga(),
    paydaySaga(),
  ]);
}
