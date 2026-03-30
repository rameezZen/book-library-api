'use strict';

require('dotenv').config();
const path = require('path');
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');
const apiRoutes = require('./routes');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 3000;

const swaggerOptions = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Book Library API',
      version: '1.0.0',
      description: 'REST API for managing authors, categories, books, and cover images (Google Cloud Storage).',
    },
    servers: [{ url: `http://localhost:${PORT}`, description: 'Local' }],
    components: {
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                message: { type: 'string' },
                code: { type: 'string' },
                details: { type: 'object' },
              },
            },
          },
        },
        Author: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            bio: { type: 'string' },
            birthDate: { type: 'string', format: 'date' },
            nationality: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Category: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            description: { type: 'string' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        Book: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            title: { type: 'string' },
            description: { type: 'string' },
            isbn: { type: 'string' },
            publishedYear: { type: 'integer' },
            pageCount: { type: 'integer' },
            language: { type: 'string' },
            coverImageUrl: { type: 'string', nullable: true },
            authorId: { type: 'string', format: 'uuid' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
      },
      parameters: {
        Page: { in: 'query', name: 'page', schema: { type: 'integer', default: 1 } },
        Limit: { in: 'query', name: 'limit', schema: { type: 'integer', default: 10 } },
        Id: { in: 'path', name: 'id', required: true, schema: { type: 'string', format: 'uuid' } },
      },
    },
  },
  apis: [path.join(__dirname, 'docs', 'swagger-routes.js')],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(requestLogger);

app.get('/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

app.use('/api', apiRoutes);

app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    logger.info(`Book Library API listening on port ${PORT}`);
  });
}

module.exports = app;
