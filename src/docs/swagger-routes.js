/**
 * @openapi
 * /api/authors:
 *   post:
 *     tags: [Authors]
 *     summary: Create author
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string }
 *               bio: { type: string }
 *               birthDate: { type: string, format: date }
 *               nationality: { type: string }
 *     responses:
 *       201: { description: Created }
 *       400: { description: Bad request, content: { application/json: { schema: { $ref: '#/components/schemas/Error' } } } }
 *   get:
 *     tags: [Authors]
 *     summary: List authors (paginated)
 *     parameters:
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/Limit'
 *     responses:
 *       200: { description: OK }
 *
 * /api/authors/{id}:
 *   get:
 *     tags: [Authors]
 *     summary: Get author with books
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200: { description: OK }
 *       404: { description: Not found }
 *   put:
 *     tags: [Authors]
 *     summary: Update author
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               bio: { type: string }
 *               birthDate: { type: string }
 *               nationality: { type: string }
 *     responses:
 *       200: { description: OK }
 *       404: { description: Not found }
 *   delete:
 *     tags: [Authors]
 *     summary: Soft-delete author
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       204: { description: No content }
 *       404: { description: Not found }
 *
 * /api/categories:
 *   post:
 *     tags: [Categories]
 *     summary: Create category
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name: { type: string }
 *               description: { type: string }
 *     responses:
 *       201: { description: Created }
 *   get:
 *     tags: [Categories]
 *     summary: List categories
 *     responses:
 *       200: { description: OK }
 *
 * /api/categories/{id}:
 *   get:
 *     tags: [Categories]
 *     summary: Get category with books
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200: { description: OK }
 *       404: { description: Not found }
 *   put:
 *     tags: [Categories]
 *     summary: Update category
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200: { description: OK }
 *   delete:
 *     tags: [Categories]
 *     summary: Delete category
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       204: { description: No content }
 *
 * /api/books:
 *   post:
 *     tags: [Books]
 *     summary: Create book
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, authorId]
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               isbn: { type: string }
 *               publishedYear: { type: integer }
 *               pageCount: { type: integer }
 *               language: { type: string }
 *               authorId: { type: string, format: uuid }
 *               categoryIds:
 *                 type: array
 *                 items: { type: string, format: uuid }
 *     responses:
 *       201: { description: Created }
 *   get:
 *     tags: [Books]
 *     summary: List books (filters + pagination)
 *     parameters:
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/Limit'
 *       - in: query
 *         name: authorId
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: categoryId
 *         schema: { type: string, format: uuid }
 *       - in: query
 *         name: publishedYear
 *         schema: { type: integer }
 *     responses:
 *       200: { description: OK }
 *
 * /api/books/search:
 *   get:
 *     tags: [Books]
 *     summary: Search books
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema: { type: string }
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/Limit'
 *     responses:
 *       200: { description: OK }
 *
 * /api/books/bulk:
 *   post:
 *     tags: [Books]
 *     summary: Bulk create books (transaction)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [books]
 *             properties:
 *               books:
 *                 type: array
 *                 items:
 *                   type: object
 *     responses:
 *       201: { description: Created }
 *
 * /api/books/{id}:
 *   get:
 *     tags: [Books]
 *     summary: Get book with author and categories
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200: { description: OK }
 *       404: { description: Not found }
 *   put:
 *     tags: [Books]
 *     summary: Update book
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       200: { description: OK }
 *   delete:
 *     tags: [Books]
 *     summary: Delete book
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       204: { description: No content }
 *
 * /api/books/{id}/cover:
 *   post:
 *     tags: [Books]
 *     summary: Upload cover image (multipart field name cover)
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               cover:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200: { description: OK }
 *   delete:
 *     tags: [Books]
 *     summary: Remove cover from GCS and book record
 *     parameters:
 *       - $ref: '#/components/parameters/Id'
 *     responses:
 *       204: { description: No content }
 *
 * /api/stats:
 *   get:
 *     tags: [Statistics]
 *     summary: Library statistics
 *     responses:
 *       200: { description: OK }
 */

module.exports = {};
