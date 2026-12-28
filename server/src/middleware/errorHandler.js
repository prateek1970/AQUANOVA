export function notFoundHandler(_req, res) {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
}

export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || 500;
  const safeMessage =
    status < 500 || err.isSafe
      ? err.message || 'Request failed'
      : 'Internal server error';

  // Never log raw secrets; log only safe error summary
  console.error(`[API Error ${status}]`, err.message);

  res.status(status).json({
    success: false,
    error: safeMessage,
    ...(err.details ? { details: err.details } : {}),
  });
}
