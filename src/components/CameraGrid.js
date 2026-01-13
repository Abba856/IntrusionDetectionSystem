import React, { useState, useEffect } from 'react';
import { Grid, Card, CardMedia, CardContent, Typography, Chip, Box, Dialog, DialogContent, DialogTitle, IconButton, CardActionArea } from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import { fetchCameras } from '../store/cameraSlice';
import WebcamStream from './WebcamStream';

const CameraGrid = () => {
  const dispatch = useDispatch();
  const { cameras, loading } = useSelector(state => state.camera);
  const [selectedCamera, setSelectedCamera] = useState(null);

  useEffect(() => {
    dispatch(fetchCameras());
  }, [dispatch]);

  const handleCameraClick = (camera) => {
    setSelectedCamera(camera);
  };

  const handleCloseFullscreen = () => {
    setSelectedCamera(null);
  };

  if (loading) {
    return <Typography>Loading cameras...</Typography>;
  }

  return (
    <>
      <Grid container spacing={2}>
        {cameras.map((camera) => (
          <Grid item xs={12} sm={6} md={4} key={camera.id}>
            <Card
              sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
            >
              <CardActionArea
                sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
                onClick={() => handleCameraClick(camera)}
              >
                <CardContent sx={{ flexGrow: 1, padding: '16px !important' }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography gutterBottom variant="h6" component="div">
                      {camera.name}
                    </Typography>
                    <Chip
                      label={camera.status}
                      size="small"
                      color={camera.status === 'connected' ? 'success' : 'error'}
                    />
                  </Box>
                  <Box
                    sx={{
                      height: 140,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      backgroundColor: '#000',
                      borderRadius: 1,
                      overflow: 'hidden'
                    }}
                  >
                    {camera.isWebcam ? (
                      <WebcamStream
                        onStreamReady={() => console.log('Webcam stream ready')}
                        onError={(err) => console.error('Webcam error:', err)}
                      />
                    ) : (
                      <CardMedia
                        component="img"
                        height="140"
                        image={camera.snapshotUrl || "/api/v1/streams/snapshot/" + camera.id}
                        alt={camera.name}
                        sx={{ objectFit: 'contain', height: '140px' }}
                      />
                    )}
                  </Box>
                  <Typography variant="body2" color="text.secondary" mt={1}>
                    {camera.location || 'Unknown location'}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Fullscreen View Dialog */}
      <Dialog
        open={!!selectedCamera}
        onClose={handleCloseFullscreen}
        maxWidth="lg"
        fullWidth
      >
        {selectedCamera && (
          <>
            <DialogTitle>
              {selectedCamera.name}
              <IconButton
                aria-label="close"
                onClick={handleCloseFullscreen}
                sx={{ position: 'absolute', right: 8, top: 8 }}
              >
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers sx={{ height: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {selectedCamera.isWebcam ? (
                <Box sx={{ width: '100%', height: '100%' }}>
                  <WebcamStream
                    onStreamReady={() => console.log('Fullscreen webcam stream ready')}
                    onError={(err) => console.error('Fullscreen webcam error:', err)}
                  />
                </Box>
              ) : (
                <Box display="flex" justifyContent="center" alignItems="center" width="100%" height="100%">
                  <img
                    src={selectedCamera.streamUrl || `/api/v1/streams/feed/${selectedCamera.id}`}
                    alt={selectedCamera.name}
                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                  />
                </Box>
              )}
            </DialogContent>
          </>
        )}
      </Dialog>
    </>
  );
};

export default CameraGrid;