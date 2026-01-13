# Intrusion Detection System - Backend

This is the backend server for the Intrusion Detection System, built with Node.js, Express, and MongoDB.

## Features

- **User Authentication**: Secure JWT-based authentication system
- **Camera Management**: CRUD operations for IP cameras with RTSP support
- **Zone Configuration**: Define detection zones with polygon boundaries
- **Event Tracking**: Log and monitor intrusion events with severity levels
- **System Status**: Real-time system health and statistics
- **RESTful API**: Well-structured API endpoints following REST conventions

## Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.0 or higher) - either locally installed or using MongoDB Atlas
- Git

## Setup Instructions

1. Clone the repository (if you haven't already):
```bash
git clone <repository-url>
cd ids-backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
   - Copy the `.env` file and customize the values as needed:
```bash
cp .env.example .env
```
   - Update the values in `.env`:
     - `MONGODB_URI`: Your MongoDB connection string
     - `JWT_SECRET`: A strong secret key for JWT signing
     - `FRONTEND_URL`: The URL of your frontend application

4. Start the MongoDB service:
   - If using local MongoDB: `sudo systemctl start mongod` (Linux) or start MongoDB Compass/MongoDB service
   - If using MongoDB Atlas: ensure your connection string in `.env` is correct

5. Start the development server:
```bash
npm run dev
```

The server will start on `http://localhost:8000` by default.

## API Endpoints

### Authentication
- `POST /api/v1/users/register` - Register a new user
- `POST /api/v1/users/login` - Login user and get JWT token
- `GET /api/v1/users/profile` - Get current user profile (requires auth)

### Cameras
- `GET /api/v1/cameras` - Get all cameras for user (requires auth)
- `POST /api/v1/cameras` - Create a new camera (requires auth)
- `GET /api/v1/cameras/:id` - Get a specific camera (requires auth)
- `PUT /api/v1/cameras/:id` - Update a camera (requires auth)
- `DELETE /api/v1/cameras/:id` - Delete a camera (requires auth)

### Zones
- `GET /api/v1/zones` - Get all zones for user (requires auth)
- `POST /api/v1/zones` - Create a new zone (requires auth)
- `GET /api/v1/zones/:id` - Get a specific zone (requires auth)
- `PUT /api/v1/zones/:id` - Update a zone (requires auth)
- `DELETE /api/v1/zones/:id` - Delete a zone (requires auth)

### Events
- `GET /api/v1/events` - Get all events for user (requires auth)
- `POST /api/v1/events` - Create a new event (requires auth)
- `GET /api/v1/events/:id` - Get a specific event (requires auth)
- `GET /api/v1/events/stats/:period?` - Get events statistics (requires auth)

### Status
- `GET /api/v1/status` - Get system status for user (requires auth)
- `GET /api/v1/status/health` - Get detailed system health (requires auth)

## Environment Variables

- `PORT`: Port number for the server (default: 8000)
- `MONGODB_URI`: MongoDB connection string (default: mongodb://localhost:27017/ids_db)
- `JWT_SECRET`: Secret key for JWT signing (required)
- `FRONTEND_URL`: URL of the frontend application for CORS (default: http://localhost:3000)
- `NODE_ENV`: Environment mode (development/production)

## Running in Production

For production deployment:

1. Set `NODE_ENV=production` in your `.env` file
2. Use a process manager like PM2:
```bash
npm install -g pm2
pm2 start server.js --name "ids-backend"
```

3. Set up a reverse proxy (like Nginx) to handle SSL termination
4. Ensure your MongoDB is properly secured and backed up

## Testing

Run the test suite:
```bash
npm test
```

## Docker Deployment (Optional)

If you prefer to use Docker:

1. Create a `Dockerfile`:
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 8000
CMD ["npm", "start"]
```

2. Create a `docker-compose.yml`:
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "8000:8000"
    environment:
      - MONGODB_URI=mongodb://mongo:27017/ids_db
      - JWT_SECRET=your-secret-key
    depends_on:
      - mongo
  
  mongo:
    image: mongo:5
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

3. Run with Docker Compose:
```bash
docker-compose up -d
```

## Security Best Practices

- Always use HTTPS in production
- Regularly rotate your JWT secret
- Implement proper input validation
- Sanitize all user inputs
- Keep dependencies updated
- Use a firewall to restrict access to necessary ports only

## Troubleshooting

### Common Issues:

1. **MongoDB Connection Error**: Ensure MongoDB is running and the connection string is correct
2. **CORS Errors**: Check that FRONTEND_URL in your .env matches your frontend URL
3. **Authentication Issues**: Verify JWT_SECRET is set correctly in both backend and frontend
4. **Port Conflicts**: Change the PORT variable in .env if 8000 is already in use

For additional help, check the server logs or open an issue in the repository.