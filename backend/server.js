require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = async () => {
  const conn = require('./config/db');
  await conn();
};
const errorMiddleware = require('./middleware/errorMiddleware');
const taskRoutes = require('./routes/taskRoutes');

const app = express();

// 1. Establish database connection
connectDB();

// 2. Configure CORS middleware (cross-origin validation)
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(
  cors({
    origin: allowedOrigin,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  })
);

// 3. Setup core body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Log basic requests in development
app.use((req, res, next) => {
  console.log(`[HTTP] ${req.method} ${req.originalUrl}`);
  next();
});

// 4. Map resource routing
app.use('/bfhl/tasks', taskRoutes);

// 5. Handle unmatched API endpoints (404 Not Found)
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API route not found: ${req.method} ${req.originalUrl}`
  });
});

// 6. Connect global centralized error handling middleware
app.use(errorMiddleware);

// 7. Initiate HTTP listening port
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`[Server] Active & running in production mode on port ${PORT}`);
});

// Capture unexpected process terminations or rejections
process.on('unhandledRejection', (err) => {
  console.error(`[Process] Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});
