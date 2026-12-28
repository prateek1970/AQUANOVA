const requestCounts = new Map();

/**
 * Simple in-memory rate limiter for AI endpoints (default: 20 requests / minute per IP).
 */
export function aiRateLimiter({ windowMs = 60_000, maxRequests = 20 } = {}) {
  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    const record = requestCounts.get(key);

    if (!record || now > record.resetAt) {
      requestCounts.set(key, { count: 1, resetAt: now + windowMs });
      return next();
    }

    if (record.count >= maxRequests) {
      return res.status(429).json({
        success: false,
        error: 'Too many AI requests. Please wait a minute and try again.',
      });
    }

    record.count += 1;
    return next();
  };
}

export function requestLogger(req, _res, next) {
  console.log(`[API] ${req.method} ${req.originalUrl}`);
  next();
}
