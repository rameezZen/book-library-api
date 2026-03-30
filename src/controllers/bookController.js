'use strict';

const { Book, Author, Category, sequelize } = require('../models');
const { NotFoundError, ValidationError } = require('../utils/errors');
const storageService = require('../services/storageService');
const { Op, QueryTypes } = require('sequelize');
const path = require('path');

function getBookInclude(categoryFilter) {
  const categoryInclude = {
    model: Category,
    as: 'categories',
    through: { attributes: [] },
    required: !!categoryFilter,
    ...(categoryFilter ? { where: { id: categoryFilter } } : {}),
  };
  return [
    { model: Author, as: 'author', required: false },
    categoryInclude,
  ];
}

async function create(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { categoryIds, ...bookFields } = req.body;
    const book = await Book.create(bookFields, { transaction: t });
    if (Array.isArray(categoryIds) && categoryIds.length) {
      const categories = await Category.findAll({ where: { id: categoryIds }, transaction: t });
      if (categories.length !== categoryIds.length) {
        await t.rollback();
        return next(new ValidationError('One or more category IDs are invalid'));
      }
      await book.setCategories(categories, { transaction: t });
    }
    await t.commit();
    const full = await Book.findByPk(book.id, { include: getBookInclude() });
    res.status(201).json({ success: true, data: full });
  } catch (e) {
    await t.rollback();
    next(e);
  }
}

async function list(req, res, next) {
  try {
    const { page, limit, offset } = req.pagination;
    const { authorId, categoryId, publishedYear } = req.query;
    const where = {};
    if (authorId) where.authorId = authorId;
    if (publishedYear !== undefined && publishedYear !== '') {
      where.publishedYear = parseInt(publishedYear, 10);
    }

    const include = getBookInclude(categoryId || null);

    const { rows, count } = await Book.findAndCountAll({
      where,
      include,
      limit,
      offset,
      distinct: true,
      order: [['title', 'ASC']],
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
    const book = await Book.findByPk(req.params.id, { include: getBookInclude() });
    if (!book) throw new NotFoundError('Book not found');
    res.json({ success: true, data: book });
  } catch (e) {
    next(e);
  }
}

async function update(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const book = await Book.findByPk(req.params.id, { transaction: t });
    if (!book) throw new NotFoundError('Book not found');
    const { categoryIds, ...bookFields } = req.body;
    await book.update(bookFields, { transaction: t });
    if (categoryIds !== undefined) {
      if (!Array.isArray(categoryIds)) {
        await t.rollback();
        return next(new ValidationError('categoryIds must be an array'));
      }
      const categories = await Category.findAll({ where: { id: categoryIds }, transaction: t });
      if (categories.length !== categoryIds.length) {
        await t.rollback();
        return next(new ValidationError('One or more category IDs are invalid'));
      }
      await book.setCategories(categories, { transaction: t });
    }
    await t.commit();
    const full = await Book.findByPk(book.id, { include: getBookInclude() });
    res.json({ success: true, data: full });
  } catch (e) {
    await t.rollback();
    next(e);
  }
}

async function remove(req, res, next) {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) throw new NotFoundError('Book not found');
    if (book.coverImageUrl) {
      await storageService.deleteByUrl(book.coverImageUrl).catch(() => {});
    }
    await book.destroy();
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}

async function uploadCover(req, res, next) {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) throw new NotFoundError('Book not found');
    if (book.coverImageUrl) {
      await storageService.deleteByUrl(book.coverImageUrl).catch(() => {});
    }
    const ext = path.extname(req.file.originalname || '').replace('.', '').toLowerCase() || 'jpg';
    const { publicUrl } = await storageService.uploadBuffer(req.file.buffer, req.file.mimetype, ext);
    await book.update({ coverImageUrl: publicUrl });
    const full = await Book.findByPk(book.id, { include: getBookInclude() });
    res.status(200).json({ success: true, data: full });
  } catch (e) {
    next(e);
  }
}

async function deleteCover(req, res, next) {
  try {
    const book = await Book.findByPk(req.params.id);
    if (!book) throw new NotFoundError('Book not found');
    if (!book.coverImageUrl) {
      return res.status(204).send();
    }
    await storageService.deleteByUrl(book.coverImageUrl);
    await book.update({ coverImageUrl: null });
    res.status(204).send();
  } catch (e) {
    next(e);
  }
}

async function search(req, res, next) {
  try {
    const q = (req.query.q || '').trim();
    if (!q) {
      return next(new ValidationError('Query parameter q is required'));
    }
    const { page, limit, offset } = req.pagination;
    const like = { [Op.iLike]: `%${q}%` };

    const { rows, count } = await Book.findAndCountAll({
      where: {
        [Op.or]: [
          { title: like },
          { description: like },
          { isbn: like },
          { '$author.name$': like },
        ],
      },
      include: getBookInclude(),
      limit,
      offset,
      distinct: true,
      subQuery: false,
      order: [['title', 'ASC']],
    });

    res.json({
      success: true,
      data: rows,
      meta: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit) || 1,
      },
    });
  } catch (e) {
    next(e);
  }
}

async function stats(req, res, next) {
  try {
    const [bookCount, authorCount, categoryCount] = await Promise.all([
      Book.count(),
      Author.count({ where: { deletedAt: null } }),
      Category.count(),
    ]);

    const booksPerCategory = await sequelize.query(
      `SELECT c.id, c.name, COUNT(bc."bookId")::int AS "bookCount"
       FROM "Categories" c
       LEFT JOIN "BookCategories" bc ON bc."categoryId" = c.id
       GROUP BY c.id, c.name
       ORDER BY c.name`,
      { type: QueryTypes.SELECT }
    );

    const booksPerAuthor = await sequelize.query(
      `SELECT a.id, a.name, COUNT(b.id)::int AS "bookCount"
       FROM "Authors" a
       LEFT JOIN "Books" b ON b."authorId" = a.id
       WHERE a."deletedAt" IS NULL
       GROUP BY a.id, a.name
       ORDER BY a.name`,
      { type: QueryTypes.SELECT }
    );

    const recentUploads = await Book.findAll({
      include: getBookInclude(),
      order: [['createdAt', 'DESC']],
      limit: 10,
    });

    res.json({
      success: true,
      data: {
        totalBooks: bookCount,
        totalAuthors: authorCount,
        totalCategories: categoryCount,
        booksPerCategory,
        booksPerAuthor,
        recentUploads,
      },
    });
  } catch (e) {
    next(e);
  }
}

async function bulkCreate(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const items = req.body.books;
    if (!Array.isArray(items) || items.length === 0) {
      await t.rollback();
      return next(new ValidationError('books must be a non-empty array'));
    }
    const created = [];
    for (const item of items) {
      if (!item || typeof item !== 'object') {
        await t.rollback();
        return next(new ValidationError('Each book must be an object'));
      }
      if (!item.title || !item.authorId) {
        await t.rollback();
        return next(new ValidationError('Each book must include title and authorId'));
      }
      const { categoryIds, ...bookFields } = item;
      const book = await Book.create(bookFields, { transaction: t });
      if (Array.isArray(categoryIds) && categoryIds.length) {
        const categories = await Category.findAll({ where: { id: categoryIds }, transaction: t });
        if (categories.length !== categoryIds.length) {
          await t.rollback();
          return next(new ValidationError('One or more category IDs are invalid'));
        }
        await book.setCategories(categories, { transaction: t });
      }
      created.push(book.id);
    }
    await t.commit();
    const full = await Book.findAll({
      where: { id: created },
      include: getBookInclude(),
      order: [['createdAt', 'ASC']],
    });
    res.status(201).json({ success: true, data: full, meta: { count: full.length } });
  } catch (e) {
    await t.rollback();
    next(e);
  }
}

module.exports = {
  create,
  list,
  getById,
  update,
  remove,
  uploadCover,
  deleteCover,
  search,
  stats,
  bulkCreate,
};
