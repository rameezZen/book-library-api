'use strict';

const { Sequelize } = require('sequelize');
const multer = require('multer');
const logger = require('../utils/logger');
const { AppError } = require('../utils/errors');

function mapSequelizeError(err) {
  if (err instanceof Sequelize.ValidationError) {
    const fields = {};
    for (const e of err.errors) {
      fields[e.path] = e.message;
    }
    return { status: 400, code: 'VALIDATION_ERROR', message: 'Validation failed', details: { fields } };
  }
  if (err instanceof Sequelize.UniqueConstraintError) {
    return {
      status: 400,
      code: 'UNIQUE_CONSTRAINT',
      message: 'Duplicate value violates unique constraint',
      details: { fields: err.fields },
    };
  }
  if (err instanceof Sequelize.ForeignKeyConstraintError) {
    return {
      status: 400,
      code: 'FOREIGN_KEY_CONSTRAINT',
      message: 'Referenced record does not exist or cannot be modified',
      details: { index: err.index, table: err.table },
    };
  }
  if (err instanceof Sequelize.DatabaseError) {
    return {
      status: 400,
      code: 'DATABASE_ERROR',
      message: err.message,
      details: {},
    };
  }
  return null;
}

function mapMulterError(err) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return {
        status: 400,
        code: 'FILE_TOO_LARGE',
        message: 'File exceeds maximum allowed size',
        details: { maxBytes: err.limit },
      };
    }
    return {
      status: 400,
      code: 'UPLOAD_ERROR',
      message: err.message,
      details: { code: err.code },
    };
  }
  return null;
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  logger.error('Request error', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
  });

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        message: err.message,
        code: err.code,
        details: err.details,
      },
    });
  }

  const seq = mapSequelizeError(err);
  if (seq) {
    return res.status(seq.status).json({
      success: false,
      error: {
        message: seq.message,
        code: seq.code,
        details: seq.details,
      },
    });
  }

  const multerMapped = mapMulterError(err);
  if (multerMapped) {
    return res.status(multerMapped.status).json({
      success: false,
      error: {
        message: multerMapped.message,
        code: multerMapped.code,
        details: multerMapped.details,
      },
    });
  }

  if (err.code && String(err.message).toLowerCase().includes('storage')) {
    return res.status(500).json({
      success: false,
      error: {
        message: 'Cloud storage error',
        code: 'GCS_ERROR',
        details: process.env.NODE_ENV === 'production' ? {} : { message: err.message },
      },
    });
  }

  const status = err.status || err.statusCode || 500;
  const payload = {
    success: false,
    error: {
      message: status === 500 ? 'Internal server error' : err.message,
      code: 'INTERNAL_SERVER_ERROR',
      details: {},
    },
  };

  if (process.env.NODE_ENV !== 'production' && status === 500) {
    payload.error.details = { stack: err.stack, message: err.message };
  }

  return res.status(status >= 400 && status < 600 ? status : 500).json(payload);
}

module.exports = errorHandler;
