# Centralized Error Handling in Express.js

Welcome! This project demonstrates how to build a clean, scalable, and beginner-friendly error handling system for Node.js/Express applications. 

## 1. The Problem We Are Solving

In a typical Express app, you might find yourself writing `try...catch` blocks inside every single route or controller. If a database query fails, or a user isn't found, you have to manually write `res.status(500).json({ error: "..." })` over and over again. 

This leads to:
- Messy, repetitive code.
- Inconsistent error messages sent to the frontend.
- A high chance of forgetting to handle an error, which can crash the server.

## 2. The Solution: Centralized Error Handling

Instead of handling errors everywhere, we handle them in **ONE** place. If anything goes wrong anywhere in our app, we simply say *"Hey Express, an error happened, deal with it!"* and Express forwards it to our Global Error Handler.

Here are the key pieces we built to make this work:

### A. The Custom Error Class (`src/utils/AppError.js`)
We created our own error blueprint by extending the built-in JavaScript `Error` class. 
- **Why?** Because standard errors don't have HTTP status codes (like `404` or `400`). 
- Our `AppError` lets us attach a `statusCode` and marks the error as `isOperational` (meaning it's an error we predicted, like "User not found", rather than a random bug).

### B. The Async Wrapper (`src/utils/catchAsync.js`)
This is the magic trick that gets rid of `try...catch` blocks! 
- It's a small function that wraps around our asynchronous controllers. 
- If a promise rejects (e.g., a database crashes), `catchAsync` automatically catches it and passes it to the `next()` function. 
- Passing an error to `next(err)` tells Express to skip all normal routes and go straight to the error handler.

### C. The Global Error Handler (`src/middlewares/errorHandler.js`)
This is the final destination for all errors. 
- Express knows a middleware is an error handler because it takes exactly 4 arguments: `(err, req, res, next)`.
- It looks at the error it received, formats it nicely, and sends a consistent JSON response back to the user/frontend. 

### D. Catching Unhandled Routes (404s) (`index.js`)
At the very bottom of our routes in `index.js`, we added a catch-all route. If a user visits a URL that doesn't exist, it hits this route, creates a new `AppError(404)`, and sends it to the global handler.

### E. Safety Nets: Process-Level Errors (`index.js`)
Sometimes errors happen completely outside of Express (like a failed database connection on startup, or a typo in synchronous code). We added listeners for `uncaughtException` and `unhandledRejection` to catch these, log them, and gracefully shut down the server instead of leaving it in a broken state.

## 3. How the Flow Works (A Quick Example)

1. A user requests a user ID that doesn't exist: `GET /api/users/99`
2. The `getUser` controller runs. It checks the database and finds nothing.
3. The controller creates an error: `return next(new AppError('No user found', 404))`
4. Express skips all other code and jumps straight to `errorHandler.js`.
5. The error handler formats the response and sends back a clean `404 Not Found` JSON response.

## 4. Before vs. After Example

Here is a comparison of a typical controller function before and after implementing this centralized error handling system.

### BEFORE: The Messy Way
Without centralized error handling, you have to manually catch and format every possible error.

```javascript
exports.getUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 1. Handle bad input (Operational Error)
    if (!id) {
      return res.status(400).json({
        status: 'fail',
        message: 'Please provide a user ID'
      });
    }

    const user = await User.findById(id);

    // 2. Handle not found (Operational Error)
    if (!user) {
      return res.status(404).json({
        status: 'fail',
        message: 'No user found with that ID'
      });
    }

    // Success
    res.status(200).json({
      status: 'success',
      data: { user }
    });

  } catch (error) {
    // 3. Handle unexpected errors (e.g., Database crash)
    console.error(error);
    res.status(500).json({
      status: 'error',
      message: 'Something went wrong on the server'
    });
  }
};
```

### AFTER: The Clean Way
With our `catchAsync` wrapper and `AppError` class, the code becomes much shorter and focuses only on the business logic.

```javascript
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

exports.getUser = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  // 1. Handle bad input
  if (!id) {
    return next(new AppError('Please provide a user ID', 400));
  }

  const user = await User.findById(id);

  // 2. Handle not found
  if (!user) {
    return next(new AppError('No user found with that ID', 404));
  }

  // Success
  res.status(200).json({
    status: 'success',
    data: { user }
  });
  
  // 3. Unexpected errors? `catchAsync` automatically catches them and sends them to the global handler!
});
```

## Summary of Learnings

- **NEVER** repeat `try...catch` blocks in Express controllers. Use a wrapper like `catchAsync`.
- **ALWAYS** send consistent error responses to the frontend so they know exactly how to parse them.
- **USE** a custom Error class to easily assign HTTP status codes to your errors.
- **DELEGATE** all error formatting and responding to a single Global Error Handling middleware.
