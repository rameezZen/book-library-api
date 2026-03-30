'use strict';

const { Author, Book } = require('../models');
const { NotFoundError } = require('../utils/errors');

async function create(req, res, next) {
  try {
    const author = await Author.create(req.body);
    res.status(201).json({ success: true, data: author });
  } catch (e) {
    next(e);
  }
}

async function list(req, res, next) {
  try {
    const { page, limit, offset } = req.pagination;
    const { rows, count } = await Author.findAndCountAll({
      limit,
      offset,
      order: [['name', 'ASC']],
      distinct: true,
    });
    res.json({
      success: true,
      data: rows,
      meta: { page, limit, total: count, totalPages: Math.ceil(count / limit) || 1 },
    });
  } catch (e) {
    next(e);
  }
}

async function getById(req, res, next) {
  try {
    const author = await Author.findByPk(req.params.id, {
      include: [{ model: Book, as: 'books', required: false }],
    });
    if (!author) throw new NotFoundError('Author not found');
    res.json({ success: true, data: author });
  } catch (e) {
    next(e);
  }
}

async function update(req, res, next) {
  try {
    const author = await Author.findByPk(req.params.id);
    if (!author) throw new NotFoundError('Author not found');
    await author.update(req.body);
    res.json({ success: true, data: author });
  } catch (e) {
    next(e);
  }
}

async function remove(req, res, next) {
  try {
    const author = await Author.findByPk(req.params.id);
    if (!author) throw new NotFoundError('Author not found');
    await author.destroy();
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}

module.exports = { create, list, getById, update, remove };
