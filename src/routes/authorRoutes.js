'use strict';

const express = require('express');
const router = express.Router();
const authorController = require('../controllers/authorController');
const pagination = require('../middleware/pagination');
const { validateBody } = require('../middleware/validateRequest');
const schemas = require('../validators/schemas');

router.post('/', validateBody(schemas.authorCreate), authorController.create);
router.get('/', pagination, authorController.list);
router.get('/:id', authorController.getById);
router.put('/:id', validateBody(schemas.authorUpdate), authorController.update);
router.delete('/:id', authorController.remove);

module.exports = router;
