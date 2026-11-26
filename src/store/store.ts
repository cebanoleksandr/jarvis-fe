import { configureStore } from '@reduxjs/toolkit';
import alertSlice from './alertSlice';
import uiSlice from './uiSlice';

export const store = configureStore({
  reducer: {
    alert: alertSlice,
    ui: uiSlice,
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;