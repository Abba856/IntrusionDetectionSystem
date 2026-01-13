import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import cameraReducer from './cameraSlice';
import zoneReducer from './zoneSlice';
import eventReducer from './eventSlice';
import dashboardReducer from './dashboardSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    camera: cameraReducer,
    zone: zoneReducer,
    event: eventReducer,
    dashboard: dashboardReducer,
  },
});