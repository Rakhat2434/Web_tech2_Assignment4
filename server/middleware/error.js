// server/middleware/error.js
// Global error handling middleware

/**
 * 404 — Not Found
 */
const notFound = (req, res, next) => {
  const error = new Error(`❌ Not Found — ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Global Error Handler
 */
const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;

  res.status(statusCode);

  console.error(`
╔══════════════════════════════════════╗
║   🔥 SERVER ERROR                    ║
╠══════════════════════════════════════╣
║   Message: ${err.message}
║   Status:  ${statusCode}
║   Route:   ${req.method} ${req.originalUrl}
╚══════════════════════════════════════╝
  `);

  res.json({
    success: false,
    error: err.message,
    status: statusCode,
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};

module.exports = {
  notFound,
  errorHandler,
};
