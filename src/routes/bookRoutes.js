'use strict';

const express = require('express');
const router = express.Router();
const bookController = require('../controllers/bookController');
const pagination = require('../middleware/pagination');
const { validateBody } = require('../middleware/validateRequest');
const { handleMulterUpload } = require('../middleware/uploadCover');
const schemas = require('../validators/schemas');

router.get('/search', pagination, bookController.search);
router.post('/bulk', validateBody(schemas.bulkBooks), bookController.bulkCreate);
router.post('/', validateBody(schemas.bookCreate), bookController.create);
router.get('/', pagination, bookController.list);
router.get('/:id', bookController.getById);
router.put('/:id', validateBody(schemas.bookUpdate), bookController.update);
router.delete('/:id', bookController.remove);
router.post('/:id/cover', handleMulterUpload, bookController.uploadCover);
router.delete('/:id/cover', bookController.deleteCover);

module.exports = router;
