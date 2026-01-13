const express = require('express');
const router = express.Router();

// Serve API documentation
router.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Intrusion Detection System - API Documentation</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            margin: 0;
            padding: 20px;
            background-color: #f4f4f4;
            color: #333;
        }
        .container {
            max-width: 1000px;
            margin: 0 auto;
            background: white;
            padding: 20px;
            border-radius: 5px;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        h1, h2, h3 {
            color: #2c3e50;
        }
        .endpoint {
            background: #f8f9fa;
            border-left: 4px solid #3498db;
            padding: 15px;
            margin: 15px 0;
            border-radius: 0 5px 5px 0;
        }
        .method {
            display: inline-block;
            padding: 2px 8px;
            background: #3498db;
            color: white;
            border-radius: 3px;
            font-weight: bold;
            text-transform: uppercase;
            font-size: 0.8em;
        }
        .post { background: #27ae60; }
        .get { background: #3498db; }
        .put { background: #f39c12; }
        .delete { background: #e74c3c; }
        code {
            background: #eee;
            padding: 2px 4px;
            border-radius: 3px;
            font-family: monospace;
        }
        pre {
            background: #2c3e50;
            color: #ecf0f1;
            padding: 15px;
            overflow-x: auto;
            border-radius: 5px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin: 15px 0;
        }
        th, td {
            border: 1px solid #ddd;
            padding: 10px;
            text-align: left;
        }
        th {
            background-color: #f2f2f2;
        }
        .auth-required {
            color: #e74c3c;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>Intrusion Detection System - API Documentation</h1>
        <p>Welcome to the Intrusion Detection System API. This documentation provides details about all available endpoints.</p>
        
        <h2>Base URL</h2>
        <p><code>http://localhost:8001/api/v1</code></p>
        
        <h2>Authentication</h2>
        <p>Most endpoints require authentication via JWT tokens. Include the token in the Authorization header:</p>
        <pre>Authorization: Bearer &lt;your-jwt-token&gt;</pre>
        
        <h2>Endpoints</h2>
        
        <div class="endpoint">
            <h3><span class="method get">GET</span> /status</h3>
            <p class="auth-required">Requires Authentication</p>
            <p>Get system status for the authenticated user.</p>
            
            <h4>Response</h4>
            <pre>{
  "status": "operational",
  "camerasConnected": 2,
  "activeZones": 3,
  "recentEvents": 5,
  "user": {
    "id": "user_id",
    "username": "username",
    "role": "user"
  }
}</pre>
        </div>
        
        <div class="endpoint">
            <h3><span class="method post">POST</span> /users/register</h3>
            <p>Register a new user account.</p>
            
            <h4>Request Body</h4>
            <pre>{
  "username": "string (3-30 chars, alphanumeric and underscore)",
  "email": "valid email address",
  "password": "string (min 6 chars)"
}</pre>
            
            <h4>Response</h4>
            <pre>{
  "message": "User registered successfully",
  "token": "jwt token",
  "user": {
    "id": "user_id",
    "username": "username",
    "email": "email",
    "role": "user"
  }
}</pre>
        </div>
        
        <div class="endpoint">
            <h3><span class="method post">POST</span> /users/login</h3>
            <p>Login to an existing user account.</p>
            
            <h4>Request Body</h4>
            <pre>{
  "username": "string",
  "password": "string"
}</pre>
            
            <h4>Response</h4>
            <pre>{
  "message": "Login successful",
  "access_token": "jwt token",
  "user": {
    "id": "user_id",
    "username": "username",
    "email": "email",
    "role": "user"
  }
}</pre>
        </div>
        
        <div class="endpoint">
            <h3><span class="method get">GET</span> /users/profile</h3>
            <p class="auth-required">Requires Authentication</p>
            <p>Get the profile of the authenticated user.</p>
            
            <h4>Response</h4>
            <pre>{
  "user": {
    "id": "user_id",
    "username": "username",
    "email": "email",
    "role": "user",
    "isActive": true,
    "createdAt": "timestamp",
    "lastLogin": "timestamp"
  }
}</pre>
        </div>
        
        <div class="endpoint">
            <h3><span class="method post">POST</span> /users/refresh</h3>
            <p class="auth-required">Requires Authentication</p>
            <p>Refresh the authentication token.</p>
            
            <h4>Response</h4>
            <pre>{
  "access_token": "new jwt token"
}</pre>
        </div>
        
        <div class="endpoint">
            <h3><span class="method get">GET</span> /cameras</h3>
            <p class="auth-required">Requires Authentication</p>
            <p>Get all cameras for the authenticated user.</p>
            
            <h4>Query Parameters</h4>
            <table>
                <tr><th>Parameter</th><th>Type</th><th>Description</th></tr>
                <tr><td>self</td><td>boolean</td><td>Include self parameter (required for some endpoints)</td></tr>
            </table>
            
            <h4>Response</h4>
            <pre>[
  {
    "id": "camera_id",
    "name": "camera name",
    "rtspUrl": "rtsp url or null for webcam",
    "username": "username or null",
    "password": "password or null",
    "enabled": true,
    "fps": 15,
    "width": 1920,
    "height": 1080,
    "detectionEnabled": true,
    "status": "connected/disconnected",
    "location": "location",
    "isWebcam": true/false
  }
]</pre>
        </div>
        
        <div class="endpoint">
            <h3><span class="method post">POST</span> /cameras</h3>
            <p class="auth-required">Requires Authentication</p>
            <p>Create a new camera.</p>
            
            <h4>Request Body</h4>
            <pre>{
  "name": "camera name",
  "rtspUrl": "rtsp url",
  "username": "username",
  "password": "password",
  "enabled": true,
  "fps": 15,
  "width": 1920,
  "height": 1080,
  "detectionEnabled": true
}</pre>
            
            <h4>Response</h4>
            <pre>{
  "id": "new_camera_id",
  "name": "camera name",
  ...
}</pre>
        </div>
        
        <div class="endpoint">
            <h3><span class="method get">GET</span> /cameras/:id</h3>
            <p class="auth-required">Requires Authentication</p>
            <p>Get a specific camera by ID.</p>
            
            <h4>Parameters</h4>
            <table>
                <tr><th>Parameter</th><th>Type</th><th>Description</th></tr>
                <tr><td>id</td><td>string</td><td>Camera ID</td></tr>
            </table>
            
            <h4>Response</h4>
            <pre>{
  "id": "camera_id",
  "name": "camera name",
  ...
}</pre>
        </div>
        
        <div class="endpoint">
            <h3><span class="method put">PUT</span> /cameras/:id</h3>
            <p class="auth-required">Requires Authentication</p>
            <p>Update a camera by ID.</p>
            
            <h4>Parameters</h4>
            <table>
                <tr><th>Parameter</th><th>Type</th><th>Description</th></tr>
                <tr><td>id</td><td>string</td><td>Camera ID</td></tr>
            </table>
            
            <h4>Request Body</h4>
            <p>Same as POST /cameras but with updated values.</p>
        </div>
        
        <div class="endpoint">
            <h3><span class="method delete">DELETE</span> /cameras/:id</h3>
            <p class="auth-required">Requires Authentication</p>
            <p>Delete a camera by ID.</p>
            
            <h4>Parameters</h4>
            <table>
                <tr><th>Parameter</th><th>Type</th><th>Description</th></tr>
                <tr><td>id</td><td>string</td><td>Camera ID</td></tr>
            </table>
        </div>
        
        <div class="endpoint">
            <h3><span class="method get">GET</span> /zones</h3>
            <p class="auth-required">Requires Authentication</p>
            <p>Get all zones for the authenticated user.</p>
            
            <h4>Query Parameters</h4>
            <table>
                <tr><th>Parameter</th><th>Type</th><th>Description</th></tr>
                <tr><td>self</td><td>boolean</td><td>Include self parameter (required for some endpoints)</td></tr>
            </table>
            
            <h4>Response</h4>
            <pre>[
  {
    "id": "zone_id",
    "name": "zone name",
    "cameraId": "camera_id",
    "zoneType": "restricted|monitored|exclusion",
    "enabled": true,
    "intrusionTimeout": 30,
    "minObjects": 1,
    "severity": 1-5,
    "description": "description",
    "points": [[x,y], [x,y], ...],
    "createdAt": "timestamp",
    "updatedAt": "timestamp"
  }
]</pre>
        </div>
        
        <div class="endpoint">
            <h3><span class="method post">POST</span> /zones</h3>
            <p class="auth-required">Requires Authentication</p>
            <p>Create a new zone.</p>
            
            <h4>Request Body</h4>
            <pre>{
  "name": "zone name",
  "cameraId": "camera_id",
  "zoneType": "restricted|monitored|exclusion",
  "enabled": true,
  "intrusionTimeout": 30,
  "minObjects": 1,
  "severity": 1-5,
  "description": "description",
  "points": [[x,y], [x,y], ...]
}</pre>
        </div>
        
        <div class="endpoint">
            <h3><span class="method put">PUT</span> /zones/:id</h3>
            <p class="auth-required">Requires Authentication</p>
            <p>Update a zone by ID.</p>
            
            <h4>Parameters</h4>
            <table>
                <tr><th>Parameter</th><th>Type</th><th>Description</th></tr>
                <tr><td>id</td><td>string</td><td>Zone ID</td></tr>
            </table>
            
            <h4>Request Body</h4>
            <p>Same as POST /zones but with updated values.</p>
        </div>
        
        <div class="endpoint">
            <h3><span class="method delete">DELETE</span> /zones/:id</h3>
            <p class="auth-required">Requires Authentication</p>
            <p>Delete a zone by ID.</p>
            
            <h4>Parameters</h4>
            <table>
                <tr><th>Parameter</th><th>Type</th><th>Description</th></tr>
                <tr><td>id</td><td>string</td><td>Zone ID</td></tr>
            </table>
        </div>
        
        <div class="endpoint">
            <h3><span class="method get">GET</span> /events</h3>
            <p class="auth-required">Requires Authentication</p>
            <p>Get all events for the authenticated user.</p>
            
            <h4>Query Parameters</h4>
            <table>
                <tr><th>Parameter</th><th>Type</th><th>Description</th></tr>
                <tr><td>limit</td><td>integer</td><td>Number of events to return (default: 10)</td></tr>
                <tr><td>self</td><td>boolean</td><td>Include self parameter (required for some endpoints)</td></tr>
            </table>
            
            <h4>Response</h4>
            <pre>[
  {
    "id": "event_id",
    "cameraId": "camera_id",
    "zoneId": "zone_id",
    "cameraName": "camera name",
    "zoneName": "zone name",
    "objectClasses": ["person", "car"],
    "severity": 1-5,
    "timestamp": "ISO date string",
    "description": "event description",
    "userId": "user_id"
  }
]</pre>
        </div>
        
        <div class="endpoint">
            <h3><span class="method post">POST</span> /events</h3>
            <p class="auth-required">Requires Authentication</p>
            <p>Create a new event.</p>
            
            <h4>Request Body</h4>
            <pre>{
  "cameraId": "camera_id",
  "zoneId": "zone_id",
  "objectClasses": ["object_class"],
  "severity": 1-5,
  "description": "event description"
}</pre>
        </div>
        
        <h2>Error Responses</h2>
        <p>All error responses follow this format:</p>
        <pre>{
  "error": "Error message"
}</pre>
        
        <h2>Rate Limiting</h2>
        <p>The API implements rate limiting to prevent abuse. During development, you can make up to 1000 requests per 15 minutes. In production, this is limited to 100 requests per 15 minutes.</p>
        
        <h2>Health Check</h2>
        <p>You can check the health of the server at: <code>http://localhost:8001/health</code></p>
    </div>
</body>
</html>
  `);
});

module.exports = router;