'use strict';

const { ValidationError } = require('../utils/errors');

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

function pagination(req, res, next) {
  let page = parseInt(req.query.page, 10);
  let limit = parseInt(req.query.limit, 10);

  if (Number.isNaN(page) || page < 1) page = DEFAULT_PAGE;
  if (Number.isNaN(limit) || limit < 1) limit = DEFAULT_LIMIT;
  if (limit > MAX_LIMIT) {
    return next(new ValidationError(`limit cannot exceed ${MAX_LIMIT}`, { limit: MAX_LIMIT }));
  }

  req.pagination = {
    page,
    limit,
    offset: (page - 1) * limit,
  };
  next();
}

module.exports = pagination;
