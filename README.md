# Intrusion Detection System - Frontend

This is a React-based frontend for an Intrusion Detection System that supports both IP cameras and webcam feeds.

## Features

- **Webcam Support**: Automatically uses your device's webcam when no IP cameras are configured
- **IP Camera Support**: Traditional IP camera integration with RTSP streams
- **Zone Configuration**: Define detection zones with polygon boundaries
- **Event Tracking**: Monitor and log intrusion events
- **Responsive Design**: Works on desktop and mobile devices

## Prerequisites

- Node.js (v14 or higher)
- A device with a webcam (for webcam functionality)

## Setup Instructions

1. Clone the repository:
```bash
git clone <repository-url>
cd ids-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

The application will be accessible at `http://localhost:3000`.

## Configuration

By default, the application will attempt to connect to a backend API at `http://localhost:8000/api/v1`. If the backend is not available, it will automatically fall back to using your device's webcam.

To configure a custom backend API URL, create a `.env` file in the root directory with the following content:

```
REACT_APP_API_URL=https://your-backend-api.com/api/v1
```

## Using with Webcam

When the application starts:
1. If no backend is available or no IP cameras are configured, the system will automatically use your device's webcam
2. You can view the webcam feed in the Camera Grid
3. You can define detection zones directly on the webcam feed
4. The system will detect motion in the defined zones

## Using with IP Cameras

1. Navigate to the "Cameras" section
2. Add your IP cameras using their RTSP URLs
3. Configure detection zones for each camera
4. Monitor events in the "Events" section

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App (irreversible)

## Troubleshooting

### Webcam not working
- Ensure your browser has permission to access the webcam
- Check that no other applications are using the webcam
- Make sure you're using HTTPS if accessing remotely (required for webcam access in most browsers)

### Backend connection issues
- Verify that your backend server is running
- Check the API URL configuration
- Look for CORS errors in the browser console

## Technologies Used

- React 18
- Redux Toolkit
- Material UI
- Axios
- React Router