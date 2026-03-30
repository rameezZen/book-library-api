'use strict';

const logger = require('../utils/logger');

const SENSITIVE_KEYS = new Set(['password', 'token', 'authorization', 'secret', 'apiKey', 'api_key']);

function sanitizeBody(body) {
  if (!body || typeof body !== 'object') return body;
  const out = Array.isArray(body) ? [...body] : { ...body };
  for (const key of Object.keys(out)) {
    if (SENSITIVE_KEYS.has(key.toLowerCase())) {
      out[key] = '[REDACTED]';
    } else if (out[key] && typeof out[key] === 'object' && !Buffer.isBuffer(out[key])) {
      out[key] = sanitizeBody(out[key]);
    }
  }
  return out;
}

function requestLogger(req, res, next) {
  const start = Date.now();
  const { method, originalUrl } = req;

  res.on('finish', () => {
    const duration = Date.now() - start;
    const status = res.statusCode;
    const level = status >= 500 ? 'error' : status >= 400 ? 'warn' : 'info';
    const bodyPreview = ['POST', 'PUT', 'PATCH'].includes(method)
      ? sanitizeBody(req.body)
      : undefined;

    logger.log(level, `${method} ${originalUrl} ${status} ${duration}ms`, {
      method,
      url: originalUrl,
      statusCode: status,
      responseTimeMs: duration,
      ...(bodyPreview !== undefined ? { body: bodyPreview } : {}),
    });
  });

  next();
}

module.exports = requestLogger;
