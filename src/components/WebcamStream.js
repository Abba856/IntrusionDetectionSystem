import React, { useRef, useEffect, useState } from 'react';
import { Box, Button, Typography, CircularProgress } from '@mui/material';

const WebcamStream = ({ onStreamReady, onError }) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const startWebcam = async () => {
      try {
        setLoading(true);
        setError(null);

        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1920 },
            height: { ideal: 1080 },
            facingMode: 'environment' // Prefer back camera on mobile devices
          },
          audio: false
        });

        streamRef.current = mediaStream; // Store in ref to avoid dependency issues

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;

          // Wait for the video to start playing
          videoRef.current.onloadedmetadata = () => {
            setLoading(false);
            if (onStreamReady) onStreamReady(mediaStream);
          };
        }
      } catch (err) {
        console.error('Error accessing webcam:', err);
        setError(err.message || 'Failed to access webcam. Please ensure you have granted permission.');
        if (onError) onError(err);
        setLoading(false);
      }
    };

    startWebcam();

    // Cleanup function
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [onStreamReady, onError]); // Dependencies without stream to avoid infinite loop

  const handleRetry = () => {
    // Restart the webcam
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    // Re-run the effect
    const startWebcam = async () => {
      try {
        setLoading(true);
        setError(null);

        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1920 },
            height: { ideal: 1080 },
            facingMode: 'environment'
          },
          audio: false
        });

        streamRef.current = mediaStream; // Store in ref to avoid dependency issues

        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.onloadedmetadata = () => {
            setLoading(false);
            if (onStreamReady) onStreamReady(mediaStream);
          };
        }
      } catch (err) {
        console.error('Error accessing webcam:', err);
        setError(err.message || 'Failed to access webcam. Please ensure you have granted permission.');
        if (onError) onError(err);
        setLoading(false);
      }
    };

    startWebcam();
  };

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
      {loading && (
        <Box 
          sx={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            width: '100%', 
            height: '100%', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: 'rgba(0,0,0,0.7)',
            zIndex: 1 
          }}
        >
          <CircularProgress />
          <Typography variant="body1" sx={{ ml: 2 }}>Accessing webcam...</Typography>
        </Box>
      )}
      
      {error && (
        <Box 
          sx={{ 
            position: 'absolute', 
            top: 0, 
            left: 0, 
            width: '100%', 
            height: '100%', 
            display: 'flex', 
            flexDirection: 'column',
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: 'rgba(0,0,0,0.7)',
            zIndex: 1,
            p: 2,
            textAlign: 'center'
          }}
        >
          <Typography variant="h6" color="error" gutterBottom>
            Webcam Access Error
          </Typography>
          <Typography variant="body2" gutterBottom>
            {typeof error === 'string' ? error : error.message || error.error || 'An error occurred accessing webcam'}
          </Typography>
          <Button 
            variant="contained" 
            onClick={handleRetry}
            sx={{ mt: 2 }}
          >
            Retry
          </Button>
        </Box>
      )}
      
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{ 
          width: '100%', 
          height: '100%', 
          objectFit: 'contain',
          backgroundColor: '#000'
        }}
      />
    </Box>
  );
};

export default WebcamStream;