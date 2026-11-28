// ============================================================================
// ERROR HANDLING MIDDLEWARE
// ============================================================================

export const errorHandler = (err, req, res, next) => {
  console.error('Error:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    timestamp: new Date().toISOString()
  });

  // Supabase errors
  if (err.code === 'PGRST116') {
    return res.status(404).json({
      error: 'Resource not found'
    });
  }

  if (err.code === '23505') {
    // Unique constraint violation
    return res.status(409).json({
      error: 'This resource already exists'
    });
  }

  if (err.code === '23503') {
    // Foreign key constraint
    return res.status(400).json({
      error: 'Invalid reference to related data'
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Invalid token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Token has expired'
    });
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: err.message
    });
  }

  // Default error
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

// ============================================================================
// 404 NOT FOUND HANDLER
// ============================================================================

export const notFoundHandler = (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    message: `${req.method} ${req.url} does not exist`
  });
};

// ============================================================================
// ASYNC WRAPPER FOR ROUTE HANDLERS
// ============================================================================

export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

// ============================================================================
// REQUEST LOGGING MIDDLEWARE
// ============================================================================

export const requestLogger = (req, res, next) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    console.log({
      timestamp: new Date().toISOString(),
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip
    });
  });

  next();
};

export default {
  errorHandler,
  notFoundHandler,
  asyncHandler,
  requestLogger
};
