import React, { useEffect } from 'react';
import {
  Container,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip
} from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { fetchEvents } from '../store/eventSlice';

const Events = () => {
  const dispatch = useDispatch();
  const { events, loading } = useSelector(state => state.event);

  useEffect(() => {
    dispatch(fetchEvents({ limit: 50 }));
  }, [dispatch]);

  const getSeverityColor = (severity) => {
    if (severity >= 4) return 'error';
    if (severity >= 3) return 'warning';
    return 'info';
  };

  if (loading) {
    return <Typography>Loading events...</Typography>;
  }

  // Ensure events is always an array
  const eventsArray = Array.isArray(events) ? events : [];

  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom>
        Event History
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Camera</TableCell>
              <TableCell>Zone</TableCell>
              <TableCell>Objects</TableCell>
              <TableCell>Severity</TableCell>
              <TableCell>Time</TableCell>
              <TableCell>Description</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {eventsArray.map((event) => (
              <TableRow key={event.id}>
                <TableCell>{event.cameraName}</TableCell>
                <TableCell>{event.zoneName}</TableCell>
                <TableCell>
                  {event.objectClasses?.map((objClass, idx) => (
                    <Chip
                      key={idx}
                      label={objClass}
                      size="small"
                      sx={{ mr: 0.5, mb: 0.5 }}
                    />
                  ))}
                </TableCell>
                <TableCell>
                  <Chip
                    label={event.severity}
                    size="small"
                    color={getSeverityColor(event.severity)}
                  />
                </TableCell>
                <TableCell>{new Date(event.timestamp).toLocaleString()}</TableCell>
                <TableCell>{event.description}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Container>
  );
};

export default Events;