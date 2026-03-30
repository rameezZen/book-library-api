'use strict';

const { Category, Book } = require('../models');
const { NotFoundError } = require('../utils/errors');

async function create(req, res, next) {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (e) {
    next(e);
  }
}

async function list(req, res, next) {
  try {
    const categories = await Category.findAll({ order: [['name', 'ASC']] });
    res.json({ success: true, data: categories });
  } catch (e) {
    next(e);
  }
}

async function getById(req, res, next) {
  try {
    const category = await Category.findByPk(req.params.id, {
      include: [
        {
          model: Book,
          as: 'books',
          through: { attributes: [] },
          required: false,
        },
      ],
    });
    if (!category) throw new NotFoundError('Category not found');
    res.json({ success: true, data: category });
  } catch (e) {
    next(e);
  }
}

async function update(req, res, next) {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) throw new NotFoundError('Category not found');
    await category.update(req.body);
    res.json({ success: true, data: category });
  } catch (e) {
    next(e);
  }
}

async function remove(req, res, next) {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) throw new NotFoundError('Category not found');
    await category.destroy();
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}

module.exports = { create, list, getById, update, remove };
