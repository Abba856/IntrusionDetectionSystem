import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchSystemStatus = createAsyncThunk(
  'dashboard/fetchSystemStatus',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/status');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message ||
                          error.response?.data?.error ||
                          error.response?.data ||
                          error.message ||
                          'An error occurred while fetching system status';
      return rejectWithValue(errorMessage);
    }
  }
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    status: 'unknown',
    camerasConnected: 0,
    activeZones: 0,
    recentEvents: 0,
    user: null,
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSystemStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSystemStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.status = action.payload.status;
        state.camerasConnected = action.payload.camerasConnected;
        state.activeZones = action.payload.activeZones;
        state.recentEvents = action.payload.recentEvents;
        state.user = action.payload.user;
      })
      .addCase(fetchSystemStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default dashboardSlice.reducer;