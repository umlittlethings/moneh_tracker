/**
 * Saga untuk operasi tanggal gajian.
 * Validasi 1-31 sebelum simpan ke localStorage.
 */

import { call, put, takeEvery } from 'redux-saga/effects';
import { validatePaydayDate } from '../utils/validators';
import {
  setPaydayRequest,
  setPaydaySuccess,
  setPaydayFailure,
} from '../store/slices/paydaySlice';
import { savePaydayToStorage } from './storageSaga';

/**
 * Saga: set tanggal gajian.
 * Validasi → dispatch success → simpan ke localStorage.
 */
export function* setPaydaySaga(action) {
  try {
    const date = action.payload;
    const validation = validatePaydayDate(date);

    if (!validation.isValid) {
      yield put(setPaydayFailure(validation.error));
      return;
    }

    yield put(setPaydaySuccess(date));
    yield call(savePaydayToStorage, date);
  } catch (error) {
    yield put(setPaydayFailure('Gagal menyimpan tanggal gajian'));
  }
}

/**
 * Watcher saga: daftarkan payday saga worker.
 * takeEvery — setiap request penting.
 */
export default function* paydaySaga() {
  yield takeEvery(setPaydayRequest.type, setPaydaySaga);
}
