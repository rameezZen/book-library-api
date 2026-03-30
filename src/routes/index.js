'use strict';

const express = require('express');
const authorRoutes = require('./authorRoutes');
const categoryRoutes = require('./categoryRoutes');
const bookRoutes = require('./bookRoutes');
const bookController = require('../controllers/bookController');

const router = express.Router();

router.use('/authors', authorRoutes);
router.use('/categories', categoryRoutes);
router.use('/books', bookRoutes);
router.get('/stats', bookController.stats);

module.exports = router;
