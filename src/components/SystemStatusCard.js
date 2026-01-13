import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';

const SystemStatusCard = ({ title, value, icon, color }) => {
  const colorMap = {
    primary: '#1976d2',
    secondary: '#dc004e',
    warning: '#ff9800',
    info: '#2196f3',
    success: '#4caf50',
    error: '#f44336'
  };

  return (
    <Card>
      <CardContent>
        <Box display="flex" alignItems="center">
          <Box fontSize="2rem" mr={2} color={colorMap[color]}>
            {icon}
          </Box>
          <Box>
            <Typography variant="h6" component="div">
              {value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default SystemStatusCard;