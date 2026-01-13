import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControlLabel,
  Switch,
  Box,
  Alert
} from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { fetchCameras, createCamera, updateCamera, deleteCamera } from '../store/cameraSlice';

const Cameras = () => {
  const dispatch = useDispatch();
  const { cameras } = useSelector(state => state.camera);

  const [openForm, setOpenForm] = useState(false);
  const [currentCamera, setCurrentCamera] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    rtspUrl: '',
    username: '',
    password: '',
    enabled: true,
    fps: 15,
    width: 1920,
    height: 1080,
    detectionEnabled: true
  });

  useEffect(() => {
    dispatch(fetchCameras());
  }, [dispatch]);

  const handleOpenForm = (camera = null) => {
    if (camera) {
      // Prevent editing the webcam
      if (camera.isWebcam) {
        alert('Webcam settings cannot be modified');
        return;
      }

      setCurrentCamera(camera);
      setFormData({
        name: camera.name,
        rtspUrl: camera.rtspUrl,
        username: camera.username,
        password: camera.password,
        enabled: camera.enabled,
        fps: camera.fps,
        width: camera.width,
        height: camera.height,
        detectionEnabled: camera.detectionEnabled
      });
    } else {
      setCurrentCamera(null);
      setFormData({
        name: '',
        rtspUrl: '',
        username: '',
        password: '',
        enabled: true,
        fps: 15,
        width: 1920,
        height: 1080,
        detectionEnabled: true
      });
    }
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    setOpenForm(false);
    setCurrentCamera(null);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (currentCamera) {
      dispatch(updateCamera({ id: currentCamera.id, ...formData }));
    } else {
      dispatch(createCamera(formData));
    }

    handleCloseForm();
  };

  const handleDelete = (id) => {
    // Prevent deleting the webcam
    const camera = cameras.find(c => c.id === id);
    if (camera && camera.isWebcam) {
      alert('Cannot delete the built-in webcam');
      return;
    }

    if (window.confirm('Are you sure you want to delete this camera?')) {
      dispatch(deleteCamera(id));
    }
  };

  // Check if we only have the webcam
  const onlyWebcam = cameras.length === 1 && cameras[0].isWebcam;

  return (
    <Container maxWidth="lg">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Camera Management</Typography>
        {!onlyWebcam && (
          <Button variant="contained" onClick={() => handleOpenForm()}>
            Add Camera
          </Button>
        )}
      </Box>

      {onlyWebcam && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Using built-in webcam. Add IP cameras for multiple camera support.
        </Alert>
      )}

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Resolution</TableCell>
              <TableCell>Detection</TableCell>
              <TableCell>Type</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {cameras.map((camera) => (
              <TableRow key={camera.id}>
                <TableCell>{camera.name}</TableCell>
                <TableCell>
                  <span className={camera.status === 'connected' ? 'status-connected' : 'status-disconnected'}>
                    {camera.status}
                  </span>
                </TableCell>
                <TableCell>{camera.width}x{camera.height}</TableCell>
                <TableCell>
                  {camera.detectionEnabled ? 'Enabled' : 'Disabled'}
                </TableCell>
                <TableCell>
                  {camera.isWebcam ? 'Webcam' : 'IP Camera'}
                </TableCell>
                <TableCell align="right">
                  <Button
                    size="small"
                    onClick={() => handleOpenForm(camera)}
                    disabled={camera.isWebcam}
                  >
                    {camera.isWebcam ? 'View' : 'Edit'}
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => handleDelete(camera.id)}
                    disabled={camera.isWebcam}
                  >
                    {camera.isWebcam ? 'N/A' : 'Delete'}
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Camera Form Dialog */}
      <Dialog open={openForm} onClose={handleCloseForm} maxWidth="md" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {currentCamera ? 'Edit Camera' : 'Add New Camera'}
          </DialogTitle>
          <DialogContent>
            {currentCamera?.isWebcam ? (
              <Alert severity="info" sx={{ mb: 2 }}>
                This is your built-in webcam. Settings cannot be modified.
              </Alert>
            ) : (
              <>
                <TextField
                  autoFocus
                  margin="dense"
                  name="name"
                  label="Camera Name"
                  fullWidth
                  variant="outlined"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
                <TextField
                  margin="dense"
                  name="rtspUrl"
                  label="RTSP URL"
                  fullWidth
                  variant="outlined"
                  value={formData.rtspUrl}
                  onChange={handleInputChange}
                  required={!currentCamera?.isWebcam}
                  disabled={currentCamera?.isWebcam}
                />
                <TextField
                  margin="dense"
                  name="username"
                  label="Username"
                  fullWidth
                  variant="outlined"
                  value={formData.username}
                  onChange={handleInputChange}
                  disabled={currentCamera?.isWebcam}
                />
                <TextField
                  margin="dense"
                  name="password"
                  label="Password"
                  type="password"
                  fullWidth
                  variant="outlined"
                  value={formData.password}
                  onChange={handleInputChange}
                  disabled={currentCamera?.isWebcam}
                />
                <Box display="flex" gap={2}>
                  <TextField
                    margin="dense"
                    name="width"
                    label="Width"
                    type="number"
                    fullWidth
                    variant="outlined"
                    value={formData.width}
                    onChange={handleInputChange}
                    disabled={currentCamera?.isWebcam}
                  />
                  <TextField
                    margin="dense"
                    name="height"
                    label="Height"
                    type="number"
                    fullWidth
                    variant="outlined"
                    value={formData.height}
                    onChange={handleInputChange}
                    disabled={currentCamera?.isWebcam}
                  />
                </Box>
                <TextField
                  margin="dense"
                  name="fps"
                  label="FPS"
                  type="number"
                  fullWidth
                  variant="outlined"
                  value={formData.fps}
                  onChange={handleInputChange}
                  disabled={currentCamera?.isWebcam}
                />
                <FormControlLabel
                  control={
                    <Switch
                      name="enabled"
                      checked={formData.enabled}
                      onChange={handleInputChange}
                      disabled={currentCamera?.isWebcam}
                    />
                  }
                  label="Enabled"
                />
                <FormControlLabel
                  control={
                    <Switch
                      name="detectionEnabled"
                      checked={formData.detectionEnabled}
                      onChange={handleInputChange}
                      disabled={currentCamera?.isWebcam}
                    />
                  }
                  label="Detection Enabled"
                />
              </>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseForm}>Cancel</Button>
            {!currentCamera?.isWebcam && (
              <Button type="submit" variant="contained">
                {currentCamera ? 'Update' : 'Create'}
              </Button>
            )}
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
};

export default Cameras;