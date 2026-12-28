export class AppError extends Error {
  constructor(statusCode, code, message) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
  }
}

/**
 * Central Express error handler so every failure returns clean, friendly JSON.
 */
export function errorHandler(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.code,
      message: err.message,
    });
  }

  console.error('Unexpected server error:', err);
  return res.status(500).json({
    error: 'INTERNAL_ERROR',
    message: 'Something went wrong on the server. Please try again.',
  });
}
