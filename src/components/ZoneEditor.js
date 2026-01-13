import React, { useRef, useEffect, useState } from 'react';
import { Box, Typography, Alert } from '@mui/material';
import { useSelector } from 'react-redux';
import WebcamStream from './WebcamStream';

const ZoneEditor = ({ points, setPoints, cameraId }) => {
  const canvasRef = useRef(null);
  const [isWebcam, setIsWebcam] = useState(false);

  const { cameras } = useSelector(state => state.camera);

  useEffect(() => {
    // Determine if the selected camera is a webcam
    const camera = cameras.find(cam => cam.id === cameraId);
    if (camera) {
      setIsWebcam(!!camera.isWebcam);
    }
  }, [cameraId, cameras]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw current points
    if (points.length > 0) {
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);

      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }

      ctx.closePath();
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw points
      points.forEach(point => {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ff0000';
        ctx.fill();
      });
    }
  }, [points]);

  const handleClick = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setPoints([...points, { x, y }]);
  };

  // Calculate aspect ratio preserving dimensions
  const calculateDimensions = () => {
    const maxWidth = 640;
    const maxHeight = 480;
    const aspectRatio = 4 / 3; // Standard webcam aspect ratio

    let width = maxWidth;
    let height = width / aspectRatio;

    if (height > maxHeight) {
      height = maxHeight;
      width = height * aspectRatio;
    }

    return { width, height };
  };

  const { width, height } = calculateDimensions();

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" mb={1}>
        Click on the image to define the zone boundary
      </Typography>
      <Box
        position="relative"
        width={`${width}px`}
        height={`${height}px`}
        border="1px solid #ccc"
        overflow="hidden"
        display="flex"
        alignItems="center"
        justifyContent="center"
      >
        {isWebcam ? (
          <Box width="100%" height="100%">
            <WebcamStream
              onStreamReady={() => console.log('Zone editor webcam ready')}
              onError={(err) => console.error('Zone editor webcam error:', err)}
            />
          </Box>
        ) : cameraId ? (
          <img
            src={`/api/v1/streams/feed/${cameraId}`}
            alt="Camera Feed"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              backgroundColor: '#000'
            }}
          />
        ) : (
          <Alert severity="info" sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            Select a camera to view feed
          </Alert>
        )}

        {/* Transparent overlay canvas for drawing zones */}
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onClick={handleClick}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            cursor: 'crosshair',
            pointerEvents: 'auto' // Allow clicks to register
          }}
        />
      </Box>
    </Box>
  );
};

export default ZoneEditor;