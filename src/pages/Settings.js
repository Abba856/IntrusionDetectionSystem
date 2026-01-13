import React from 'react';
import { Container, Typography, Paper, Box } from '@mui/material';

const Settings = () => {
  return (
    <Container maxWidth="lg">
      <Typography variant="h4" gutterBottom>
        System Settings
      </Typography>
      
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Configuration
        </Typography>
        <Box>
          <Typography variant="body1">
            System configuration options will be available here.
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Settings;