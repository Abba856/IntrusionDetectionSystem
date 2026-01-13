import React, { useEffect } from 'react';
import { Grid, Paper, Typography, Alert } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { fetchSystemStatus } from '../store/dashboardSlice';
import { fetchCameras } from '../store/cameraSlice';
import CameraGrid from '../components/CameraGrid';
import EventTimeline from '../components/EventTimeline';
import SystemStatusCard from '../components/SystemStatusCard';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { camerasConnected, activeZones, recentEvents, user } = useSelector(state => state.dashboard);
  const { cameras } = useSelector(state => state.camera);

  useEffect(() => {
    dispatch(fetchSystemStatus());
    dispatch(fetchCameras());
  }, [dispatch]);

  // Check if we only have the webcam
  const onlyWebcam = cameras.length === 1 && cameras[0]?.isWebcam;

  return (
    <div>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      {onlyWebcam && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Using built-in webcam. Add IP cameras for multiple camera support.
        </Alert>
      )}

      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} md={3}>
          <SystemStatusCard
            title="Cameras Connected"
            value={camerasConnected}
            icon="📹"
            color="primary"
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <SystemStatusCard
            title="Active Zones"
            value={activeZones}
            icon="📍"
            color="secondary"
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <SystemStatusCard
            title="Recent Events"
            value={recentEvents}
            icon="🚨"
            color="warning"
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <SystemStatusCard
            title="User"
            value={user?.username || 'N/A'}
            icon="👤"
            color="info"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} lg={8}>
          <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Live Camera Feeds
            </Typography>
            <CameraGrid />
          </Paper>
        </Grid>
        <Grid item xs={12} lg={4}>
          <Paper elevation={3} sx={{ p: 2, height: '100%' }}>
            <Typography variant="h6" gutterBottom>
              Recent Events
            </Typography>
            <EventTimeline limit={5} />
          </Paper>
        </Grid>
      </Grid>
    </div>
  );
};

export default Dashboard;