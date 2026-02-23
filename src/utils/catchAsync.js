/**
 * Wraps an async function and automatically catches any errors,
 * passing them to the Express `next()` function.
 * This eliminates the need for try-catch blocks in controllers.
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

module.exports = catchAsync;
