// Handle Uncaught Exceptions (e.g., synchronous errors outside of Express)
// It's best practice to put this at the very top before any other code runs
// process.on('uncaughtException', (err) => {
//   console.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
//   console.error(err.name, err.message);
//   process.exit(1);
// });

const express = require('express');
const userRoutes = require('./src/routes/userRoutes');
const globalErrorHandler = require('./src/middlewares/errorHandler');
const AppError = require('./src/utils/AppError');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware to parse JSON bodies and urlencoded data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic health check route
app.get('/', (req, res) => {
  res.json({ status: 'Server is running' });
});

// Mount routes
app.use('/api/users', userRoutes);

// Handle unhandled routes (404)
// If a request reaches here, it means no previous route matched
app.use((req, res, next) => {
  // Passing an error to next() skips all normal middlewares and goes straight to the error handler
  next(new AppError(`Can't find ${req.originalUrl} on this server!`, 404));
});

// Global Error Handling Middleware
// Express recognizes this as an error handler because it has 4 arguments (err, req, res, next)
app.use(globalErrorHandler);

// Start the server
const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Handle Unhandled Rejections (e.g., failed database connections outside of Express)
// process.on('unhandledRejection', (err) => {
//   console.error('UNHANDLED REJECTION! 💥 Shutting down...');
//   console.error(err.name, err.message);
//   server.close(() => {
//     process.exit(1);
//   });
// });
