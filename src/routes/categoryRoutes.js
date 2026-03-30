'use strict';

const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { validateBody } = require('../middleware/validateRequest');
const schemas = require('../validators/schemas');

router.post('/', validateBody(schemas.categoryCreate), categoryController.create);
router.get('/', categoryController.list);
router.get('/:id', categoryController.getById);
router.put('/:id', validateBody(schemas.categoryUpdate), categoryController.update);
router.delete('/:id', categoryController.remove);

module.exports = router;
