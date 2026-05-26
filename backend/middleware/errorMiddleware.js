/**
 * Centralized Error-Handling Middleware for Express application.
 * Captures, processes, and formats errors into uniform JSON responses.
 */
const errorMiddleware = (err, req, res, next) => {
  // Log the complete error trace in development
  console.error('[Central Error Handler]', err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected server error occurred';

  // 1. Handle Mongoose Validation Errors (e.g., character length constraints, type mismatches)
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((errorItem) => errorItem.message)
      .join(', ');
  }

  // 2. Handle Mongoose Cast Error (e.g., malformed IDs queried directly)
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message = 'Invalid task ID';
  }

  // 3. Handle JSON Parsing Errors
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    message = 'Malformed JSON input payload';
  }

  res.status(statusCode).json({
    success: false,
    message
  });
};

module.exports = errorMiddleware;
