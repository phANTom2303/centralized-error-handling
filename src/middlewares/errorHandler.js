/**
 * Global Error Handling Middleware
 * Any error passed to `next(err)` will end up here.
 */
const errorHandler = (err, req, res, next) => {
  // Default to 500 Internal Server Error if no status code is set
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // In development, we might want to send the full error stack
  // In production, we'd only send operational errors to the client
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    // Optional: Include stack trace for debugging
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

module.exports = errorHandler;
