export function notFound(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(error, _req, res, _next) {
  console.error(error);
  const status = Number(error?.status) || 500;
  res.status(status).json({
    success: false,
    message: error?.message || 'Internal server error',
  });
}
