export function errorMiddleware(err, req, res, next) {
  if (res.headersSent) {
    next(err);
    return;
  }
  console.error(err);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    success: false,
    error: err.message || "Internal server error",
  });
}
