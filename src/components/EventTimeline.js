import React, { useEffect } from 'react';
import { List, ListItem, ListItemAvatar, ListItemText, Avatar, Typography, Chip, Box, Divider } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { fetchEvents } from '../store/eventSlice';
import { Event as EventIcon, Person as PersonIcon, DirectionsCar as CarIcon, Warning as WarningIcon } from '@mui/icons-material';

const EventTimeline = ({ limit = 10 }) => {
  const dispatch = useDispatch();
  const { events, loading } = useSelector(state => state.event);

  useEffect(() => {
    dispatch(fetchEvents({ limit }));
  }, [dispatch, limit]);

  const getObjectIcon = (objectClass) => {
    switch(objectClass.toLowerCase()) {
      case 'person': return <PersonIcon />;
      case 'car': 
      case 'truck': 
      case 'bus': 
      case 'motorcycle': 
      case 'bicycle': return <CarIcon />;
      default: return <WarningIcon />;
    }
  };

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
    <List dense>
      {eventsArray.slice(0, limit).map((event) => (
        <React.Fragment key={event.id}>
          <ListItem alignItems="flex-start">
            <ListItemAvatar>
              <Avatar>
                <EventIcon />
              </Avatar>
            </ListItemAvatar>
            <ListItemText
              primary={
                <Box display="flex" justifyContent="space-between">
                  <span>{event.zoneName}</span>
                  <Chip 
                    label={`Severity ${event.severity}`}
                    size="small"
                    color={getSeverityColor(event.severity)}
                  />
                </Box>
              }
              secondary={
                <React.Fragment>
                  <Typography
                    sx={{ display: 'inline' }}
                    component="span"
                    variant="body2"
                    color="text.primary"
                  >
                    {event.description}
                  </Typography>
                  <br />
                  <Box mt={1}>
                    {event.objectClasses?.map((objClass, idx) => (
                      <Chip 
                        key={idx}
                        avatar={<Avatar>{getObjectIcon(objClass)}</Avatar>}
                        label={objClass}
                        size="small"
                        sx={{ mr: 0.5, mb: 0.5 }}
                      />
                    ))}
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {new Date(event.timestamp).toLocaleString()}
                  </Typography>
                </React.Fragment>
              }
            />
          </ListItem>
          <Divider variant="inset" component="li" />
        </React.Fragment>
      ))}
    </List>
  );
};

export default EventTimeline;