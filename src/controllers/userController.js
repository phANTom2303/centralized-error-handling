const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

// Simulated database call that might fail
const findUserById = async (id) => {
  if (id === '999') {
    // Simulating an unexpected database crash or timeout
    throw new Error('Database connection lost!');
  }
  if (id !== '1') {
    return null; // User not found
  }
  return { id: '1', name: 'John Doe', email: 'john@example.com' };
};

/**
 * Notice how there are NO try-catch blocks here!
 * If `findUserById` throws an error, `catchAsync` catches it and passes it to `next()`.
 * If we manually throw an `AppError`, it also goes straight to the global error handler.
 */
exports.getUser = catchAsync(async (req, res, next) => {
  const user = await findUserById(req.params.id);

  if (!user) {
    // This is an "Operational Error" - we expect this might happen
    // We pass it to next(), which triggers the global error handler
    return next(new AppError('No user found with that ID', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { user }
  });
});

exports.createUser = catchAsync(async (req, res, next) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return next(new AppError('Please provide both name and email', 400));
  }

  // Simulate successful creation
  res.status(201).json({
    status: 'success',
    data: {
      user: { id: '2', name, email }
    }
  });
});
