import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchZones = createAsyncThunk(
  'zone/fetchZones',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/zones', {
        params: { self: true } // Add required parameter
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching zones:', error);
      const errorMessage = error.response?.data?.message ||
                          error.response?.data?.error ||
                          error.response?.data ||
                          error.message ||
                          'An error occurred while fetching zones';
      return rejectWithValue(errorMessage);
    }
  }
);

export const createZone = createAsyncThunk(
  'zone/createZone',
  async (zoneData, { rejectWithValue }) => {
    try {
      // Send data with camelCase field names to match backend validation
      const response = await api.post('/zones', {
        name: zoneData.name,
        cameraId: zoneData.cameraId, // Use camelCase to match backend validation
        zoneType: zoneData.zoneType,
        enabled: zoneData.enabled,
        intrusionTimeout: zoneData.intrusionTimeout,
        minObjects: zoneData.minObjects,
        severity: zoneData.severity,
        description: zoneData.description,
        points: zoneData.points || []
      }, {
        params: { self: true } // Add required parameter
      });
      return response.data;
    } catch (error) {
      console.error('Error creating zone:', error);
      const errorMessage = error.response?.data?.message ||
                          error.response?.data?.error ||
                          error.response?.data ||
                          error.message ||
                          'An error occurred while creating zone';
      return rejectWithValue(errorMessage);
    }
  }
);

export const updateZone = createAsyncThunk(
  'zone/updateZone',
  async ({ id, ...zoneData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/zones/${id}`, {
        name: zoneData.name,
        cameraId: zoneData.cameraId, // Use camelCase to match backend validation
        zoneType: zoneData.zoneType,
        enabled: zoneData.enabled,
        intrusionTimeout: zoneData.intrusionTimeout,
        minObjects: zoneData.minObjects,
        severity: zoneData.severity,
        description: zoneData.description,
        points: zoneData.points || []
      }, {
        params: { self: true } // Add required parameter
      });
      return response.data;
    } catch (error) {
      console.error('Error updating zone:', error);
      const errorMessage = error.response?.data?.message ||
                          error.response?.data?.error ||
                          error.response?.data ||
                          error.message ||
                          'An error occurred while updating zone';
      return rejectWithValue(errorMessage);
    }
  }
);

export const deleteZone = createAsyncThunk(
  'zone/deleteZone',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/zones/${id}`, {
        params: { self: true } // Add required parameter
      });
      return id;
    } catch (error) {
      console.error('Error deleting zone:', error);
      const errorMessage = error.response?.data?.message ||
                          error.response?.data?.error ||
                          error.response?.data ||
                          error.message ||
                          'An error occurred while deleting zone';
      return rejectWithValue(errorMessage);
    }
  }
);

const zoneSlice = createSlice({
  name: 'zone',
  initialState: {
    zones: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchZones.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchZones.fulfilled, (state, action) => {
        state.loading = false;
        state.zones = action.payload;
      })
      .addCase(fetchZones.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createZone.fulfilled, (state, action) => {
        state.zones.push(action.payload);
      })
      .addCase(updateZone.fulfilled, (state, action) => {
        const index = state.zones.findIndex(z => z.id === action.payload.id);
        if (index !== -1) {
          state.zones[index] = action.payload;
        }
      })
      .addCase(deleteZone.fulfilled, (state, action) => {
        state.zones = state.zones.filter(z => z.id !== action.payload);
      });
  },
});

export default zoneSlice.reducer;