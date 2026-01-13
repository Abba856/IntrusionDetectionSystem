import React, { useState, useEffect } from 'react';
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
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box
} from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { fetchZones, createZone, updateZone, deleteZone } from '../store/zoneSlice';
import { fetchCameras } from '../store/cameraSlice';
import ZoneEditor from '../components/ZoneEditor';

const Zones = () => {
  const dispatch = useDispatch();
  const { zones } = useSelector(state => state.zone);
  const { cameras } = useSelector(state => state.camera);

  const [openForm, setOpenForm] = useState(false);
  const [currentZone, setCurrentZone] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    cameraId: '',
    zoneType: 'restricted',
    enabled: true,
    intrusionTimeout: 30,
    minObjects: 1,
    severity: 1,
    description: ''
  });
  const [points, setPoints] = useState([]);

  useEffect(() => {
    dispatch(fetchZones());
    dispatch(fetchCameras()); // Fetch cameras to populate the dropdown
  }, [dispatch]);

  const handleOpenForm = (zone = null) => {
    if (zone) {
      setCurrentZone(zone);
      setFormData({
        name: zone.name,
        cameraId: zone.cameraId,
        zoneType: zone.zoneType,
        enabled: zone.enabled,
        intrusionTimeout: zone.intrusionTimeout,
        minObjects: zone.minObjects,
        severity: zone.severity,
        description: zone.description
      });
      setPoints(zone.points || []);
    } else {
      setCurrentZone(null);
      setFormData({
        name: '',
        cameraId: '',
        zoneType: 'restricted',
        enabled: true,
        intrusionTimeout: 30,
        minObjects: 1,
        severity: 1,
        description: ''
      });
      setPoints([]);
    }
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    setOpenForm(false);
    setCurrentZone(null);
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
    
    const zoneData = {
      ...formData,
      points: points
    };
    
    if (currentZone) {
      dispatch(updateZone({ id: currentZone.id, ...zoneData }));
    } else {
      dispatch(createZone(zoneData));
    }
    
    handleCloseForm();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this zone?')) {
      dispatch(deleteZone(id));
    }
  };

  return (
    <Container maxWidth="lg">
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Zone Configuration</Typography>
        <Button variant="contained" onClick={() => handleOpenForm()}>
          Add Zone
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Camera</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Severity</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {zones.map((zone) => (
              <TableRow key={zone.id}>
                <TableCell>{zone.name}</TableCell>
                <TableCell>
                  {cameras.find(cam => cam.id === zone.cameraId)?.name || zone.cameraName || 'Unknown Camera'}
                </TableCell>
                <TableCell>{zone.zoneType}</TableCell>
                <TableCell>{zone.severity}</TableCell>
                <TableCell>
                  {zone.enabled ? 'Active' : 'Inactive'}
                </TableCell>
                <TableCell align="right">
                  <Button size="small" onClick={() => handleOpenForm(zone)}>
                    Edit
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    onClick={() => handleDelete(zone.id)}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Zone Form Dialog */}
      <Dialog open={openForm} onClose={handleCloseForm} maxWidth="md" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {currentZone ? 'Edit Zone' : 'Add New Zone'}
          </DialogTitle>
          <DialogContent>
            <TextField
              autoFocus
              margin="dense"
              name="name"
              label="Zone Name"
              fullWidth
              variant="outlined"
              value={formData.name}
              onChange={handleInputChange}
              required
            />
            <FormControl fullWidth margin="dense">
              <InputLabel>Camera</InputLabel>
              <Select
                name="cameraId"
                value={formData.cameraId}
                onChange={handleInputChange}
                required
              >
                <MenuItem value="">Select Camera</MenuItem>
                {cameras.map((camera) => (
                  <MenuItem key={camera.id} value={camera.id}>
                    {camera.name} ({camera.isWebcam ? 'Webcam' : 'IP Camera'})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth margin="dense">
              <InputLabel>Zone Type</InputLabel>
              <Select
                name="zoneType"
                value={formData.zoneType}
                onChange={handleInputChange}
                required
              >
                <MenuItem value="restricted">Restricted</MenuItem>
                <MenuItem value="monitored">Monitored</MenuItem>
                <MenuItem value="exclusion">Exclusion</MenuItem>
              </Select>
            </FormControl>
            <TextField
              margin="dense"
              name="description"
              label="Description"
              fullWidth
              multiline
              rows={3}
              variant="outlined"
              value={formData.description}
              onChange={handleInputChange}
            />
            <Box mt={2}>
              <Typography variant="subtitle1" gutterBottom>
                Zone Area (click on the map to define area)
              </Typography>
              <ZoneEditor 
                points={points} 
                setPoints={setPoints}
                cameraId={formData.cameraId}
              />
            </Box>
            <Box display="flex" gap={2} mt={2}>
              <TextField
                margin="dense"
                name="intrusionTimeout"
                label="Intrusion Timeout (seconds)"
                type="number"
                fullWidth
                variant="outlined"
                value={formData.intrusionTimeout}
                onChange={handleInputChange}
              />
              <TextField
                margin="dense"
                name="minObjects"
                label="Min Objects"
                type="number"
                fullWidth
                variant="outlined"
                value={formData.minObjects}
                onChange={handleInputChange}
              />
              <TextField
                margin="dense"
                name="severity"
                label="Severity (1-5)"
                type="number"
                fullWidth
                variant="outlined"
                value={formData.severity}
                onChange={handleInputChange}
                inputProps={{ min: 1, max: 5 }}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseForm}>Cancel</Button>
            <Button type="submit" variant="contained">
              {currentZone ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Container>
  );
};

export default Zones;