import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

// Mock data for webcam
const WEBCAM_ID = 'webcam-001';
const WEBCAM_NAME = 'Built-in Webcam';
const WEBCAM_STATUS = 'connected';

export const fetchCameras = createAsyncThunk(
  'camera/fetchCameras',
  async (_, { rejectWithValue }) => {
    try {
      // First try to get actual cameras from the API
      let cameras = [];
      try {
        const response = await api.get('/cameras');
        cameras = response.data;
      } catch (apiError) {
        console.warn('Failed to fetch cameras from API, using mock webcam:', apiError.message);
        // If API fails, return a mock webcam
        return [{
          id: WEBCAM_ID,
          name: WEBCAM_NAME,
          rtspUrl: null,
          username: null,
          password: null,
          enabled: true,
          fps: 15,
          width: 1920,
          height: 1080,
          detectionEnabled: true,
          status: WEBCAM_STATUS,
          location: 'Local Device',
          isWebcam: true
        }];
      }

      // If no cameras exist, add a mock webcam
      if (cameras.length === 0) {
        cameras.push({
          id: WEBCAM_ID,
          name: WEBCAM_NAME,
          rtspUrl: null,
          username: null,
          password: null,
          enabled: true,
          fps: 15,
          width: 1920,
          height: 1080,
          detectionEnabled: true,
          status: WEBCAM_STATUS,
          location: 'Local Device',
          isWebcam: true
        });
      }

      return cameras;
    } catch (error) {
      const errorMessage = error.response?.data?.message ||
                          error.response?.data?.error ||
                          error.response?.data ||
                          error.message ||
                          'An error occurred while fetching cameras';
      return rejectWithValue(errorMessage);
    }
  }
);

export const createCamera = createAsyncThunk(
  'camera/createCamera',
  async (cameraData, { rejectWithValue }) => {
    try {
      // If it's a webcam, don't send to API - just return mock data
      if (cameraData.isWebcam) {
        return {
          ...cameraData,
          id: WEBCAM_ID,
          status: WEBCAM_STATUS
        };
      }
      
      const response = await api.post('/cameras', cameraData);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message ||
                          error.response?.data?.error ||
                          error.response?.data ||
                          error.message ||
                          'An error occurred while creating camera';
      return rejectWithValue(errorMessage);
    }
  }
);

export const updateCamera = createAsyncThunk(
  'camera/updateCamera',
  async ({ id, ...cameraData }, { rejectWithValue }) => {
    try {
      // If it's the webcam, don't send to API - just return mock data
      if (id === WEBCAM_ID) {
        return {
          ...cameraData,
          id: WEBCAM_ID,
          status: WEBCAM_STATUS,
          isWebcam: true
        };
      }
      
      const response = await api.put(`/cameras/${id}`, cameraData);
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message ||
                          error.response?.data?.error ||
                          error.response?.data ||
                          error.message ||
                          'An error occurred while updating camera';
      return rejectWithValue(errorMessage);
    }
  }
);

export const deleteCamera = createAsyncThunk(
  'camera/deleteCamera',
  async (id, { rejectWithValue }) => {
    try {
      // Don't actually delete the webcam, just return the ID
      if (id === WEBCAM_ID) {
        return id;
      }
      
      await api.delete(`/cameras/${id}`);
      return id;
    } catch (error) {
      const errorMessage = error.response?.data?.message ||
                          error.response?.data?.error ||
                          error.response?.data ||
                          error.message ||
                          'An error occurred while deleting camera';
      return rejectWithValue(errorMessage);
    }
  }
);

const cameraSlice = createSlice({
  name: 'camera',
  initialState: {
    cameras: [],
    loading: false,
    error: null,
  },
  reducers: {
    // Add a reducer to add webcam when no cameras exist
    addWebcamIfMissing: (state) => {
      const hasRealCameras = state.cameras.some(camera => !camera.isWebcam);
      const hasWebcam = state.cameras.some(camera => camera.isWebcam);
      
      if (!hasRealCameras && !hasWebcam) {
        state.cameras.push({
          id: WEBCAM_ID,
          name: WEBCAM_NAME,
          rtspUrl: null,
          username: null,
          password: null,
          enabled: true,
          fps: 15,
          width: 1920,
          height: 1080,
          detectionEnabled: true,
          status: WEBCAM_STATUS,
          location: 'Local Device',
          isWebcam: true
        });
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCameras.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCameras.fulfilled, (state, action) => {
        state.loading = false;
        state.cameras = action.payload;
      })
      .addCase(fetchCameras.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        // On error, add the webcam as fallback
        const hasWebcam = state.cameras.some(camera => camera.isWebcam);
        if (!hasWebcam) {
          state.cameras = [{
            id: WEBCAM_ID,
            name: WEBCAM_NAME,
            rtspUrl: null,
            username: null,
            password: null,
            enabled: true,
            fps: 15,
            width: 1920,
            height: 1080,
            detectionEnabled: true,
            status: WEBCAM_STATUS,
            location: 'Local Device',
            isWebcam: true
          }];
        }
      })
      .addCase(createCamera.fulfilled, (state, action) => {
        // Check if webcam already exists
        const webcamExists = state.cameras.some(c => c.id === WEBCAM_ID);
        
        if (!webcamExists) {
          state.cameras.push(action.payload);
        }
      })
      .addCase(updateCamera.fulfilled, (state, action) => {
        const index = state.cameras.findIndex(c => c.id === action.payload.id);
        if (index !== -1) {
          state.cameras[index] = action.payload;
        } else {
          // If it doesn't exist, add it
          state.cameras.push(action.payload);
        }
      })
      .addCase(deleteCamera.fulfilled, (state, action) => {
        // Don't remove the webcam
        if (action.payload !== WEBCAM_ID) {
          state.cameras = state.cameras.filter(c => c.id !== action.payload);
        }
      });
  },
});

export const { addWebcamIfMissing } = cameraSlice.actions;
export default cameraSlice.reducer;