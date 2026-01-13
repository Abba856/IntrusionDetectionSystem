import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchEvents = createAsyncThunk(
  'event/fetchEvents',
  async ({ limit = 10 }, { rejectWithValue }) => {
    try {
      const response = await api.get('/events', {
        params: {
          limit,
          self: true // Add required parameter
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching events:', error);
      const errorMessage = error.response?.data?.message ||
                          error.response?.data?.error ||
                          error.response?.data ||
                          error.message ||
                          'An error occurred while fetching events';
      return rejectWithValue(errorMessage);
    }
  }
);

const eventSlice = createSlice({
  name: 'event',
  initialState: {
    events: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEvents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchEvents.fulfilled, (state, action) => {
        state.loading = false;
        state.events = action.payload;
      })
      .addCase(fetchEvents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        // Keep the previous events array instead of replacing it with error
      });
  },
});

export default eventSlice.reducer;