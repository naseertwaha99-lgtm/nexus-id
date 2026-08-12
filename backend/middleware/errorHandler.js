function errorHandler(err, req, res, _next) {
  console.error('[Nexus Error]', err.message);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    error: err.message || 'Internal server error'
  });
}

function notFound(req, res) {
  res.status(404).json({ success: false, error: 'Endpoint not found' });
}

module.exports = { errorHandler, notFound };
