class AppError extends Error {
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true; // Identifies errors we can predict (e.g., invalid input, not found)

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
