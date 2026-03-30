'use strict';

const authorCreate = {
  name: { type: 'string' },
  bio: { type: 'string', optional: true },
  birthDate: { type: 'string', optional: true },
  nationality: { type: 'string', optional: true },
};

const authorUpdate = {
  name: { type: 'string', optional: true },
  bio: { type: 'string', optional: true },
  birthDate: { type: 'string', optional: true },
  nationality: { type: 'string', optional: true },
};

const categoryCreate = {
  name: { type: 'string' },
  description: { type: 'string', optional: true },
};

const categoryUpdate = {
  name: { type: 'string', optional: true },
  description: { type: 'string', optional: true },
};

const bookCreate = {
  title: { type: 'string' },
  description: { type: 'string', optional: true },
  isbn: { type: 'string', optional: true },
  publishedYear: { type: 'integer', optional: true },
  pageCount: { type: 'integer', optional: true },
  language: { type: 'string', optional: true },
  authorId: { type: 'uuid' },
  categoryIds: { type: 'array', optional: true },
};

const bookUpdate = {
  title: { type: 'string', optional: true },
  description: { type: 'string', optional: true },
  isbn: { type: 'string', optional: true },
  publishedYear: { type: 'integer', optional: true },
  pageCount: { type: 'integer', optional: true },
  language: { type: 'string', optional: true },
  authorId: { type: 'uuid', optional: true },
  categoryIds: { type: 'array', optional: true },
};

const bulkBooks = {
  books: { type: 'array' },
};

module.exports = {
  authorCreate,
  authorUpdate,
  categoryCreate,
  categoryUpdate,
  bookCreate,
  bookUpdate,
  bulkBooks,
};
