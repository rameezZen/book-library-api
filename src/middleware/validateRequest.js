'use strict';

const { ValidationError } = require('../utils/errors');

/**
 * @param {Record<string, { required?: boolean, type?: 'string'|'number'|'integer'|'boolean'|'array'|'object'|'uuid', optional?: boolean }>} schema
 */
function validateBody(schema) {
  return (req, res, next) => {
    const errors = {};
    const body = req.body && typeof req.body === 'object' ? req.body : {};

    for (const [key, rules] of Object.entries(schema)) {
      const optional = rules.optional === true || rules.required === false;
      let value = body[key];
      const missing =
        !Object.prototype.hasOwnProperty.call(body, key) ||
        value === undefined ||
        value === null ||
        (rules.type === 'string' && typeof value === 'string' && value.trim() === '');

      if (!optional && missing) {
        errors[key] = 'is required';
        continue;
      }
      if (missing && optional) continue;

      value = body[key];
      const t = rules.type;

      if (t === 'string' && typeof value !== 'string') {
        errors[key] = 'must be a string';
        continue;
      }
      if (t === 'number' && typeof value !== 'number') {
        errors[key] = 'must be a number';
        continue;
      }
      if (t === 'integer' && (!Number.isInteger(value))) {
        errors[key] = 'must be an integer';
        continue;
      }
      if (t === 'boolean' && typeof value !== 'boolean') {
        errors[key] = 'must be a boolean';
        continue;
      }
      if (t === 'array' && !Array.isArray(value)) {
        errors[key] = 'must be an array';
        continue;
      }
      if (t === 'object' && (value === null || typeof value !== 'object' || Array.isArray(value))) {
        errors[key] = 'must be an object';
        continue;
      }
      if (t === 'uuid' && typeof value === 'string' && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)) {
        errors[key] = 'must be a valid UUID';
        continue;
      }
    }

    if (Object.keys(errors).length) {
      return next(new ValidationError('Invalid request body', { fields: errors }));
    }
    next();
  };
}

function validateQuery(schema) {
  return (req, res, next) => {
    const errors = {};
    const q = req.query || {};

    for (const [key, rules] of Object.entries(schema)) {
      const optional = rules.optional === true || rules.required === false;
      const raw = q[key];
      const has = raw !== undefined && raw !== '';

      if (!optional && !has) {
        errors[key] = 'is required';
        continue;
      }
      if (!has && optional) continue;

      if (rules.type === 'string' && typeof raw !== 'string') {
        errors[key] = 'must be a string';
      }
    }

    if (Object.keys(errors).length) {
      return next(new ValidationError('Invalid query parameters', { fields: errors }));
    }
    next();
  };
}

module.exports = { validateBody, validateQuery };
