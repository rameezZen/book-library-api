# Book Library API

REST API for managing authors, categories, books, and book cover images stored in **Google Cloud Storage**. Built with **Node.js**, **Express**, **PostgreSQL**, **Sequelize**, **Winston**, and **Multer**.

## Features

- CRUD for authors (soft delete), categories, and books  
- Many-to-many books ↔ categories via `BookCategories`  
- Paginated lists and filters (`authorId`, `categoryId`, `publishedYear`)  
- Full-text-style search: `GET /api/books/search?q=` (title, description, ISBN, author name)  
- Statistics: `GET /api/stats`  
- Bulk book creation with transactions: `POST /api/books/bulk`  
- Cover upload/delete: `POST|DELETE /api/books/:id/cover` (images only, max 5MB)  
- Centralized errors, Sequelize/Multer/GCS-friendly messages  
- Request logging (console + `logs/error.log`, `logs/combined.log`)  
- Swagger UI: `http://localhost:3000/api-docs`  
- Postman: `postman/Book-Library-API.postman_collection.json`

## Prerequisites

- Node.js 18+  
- PostgreSQL 14+  
- (Optional) Google Cloud project, Storage bucket, and service account key for cover uploads  

## Setup

### 1. Clone / open project

```bash
cd book-library-api
npm install
```

### 2. Environment

Copy `.env.example` to `.env` and adjust values.

```bash
cp .env.example .env
```

Required for local API + database:

- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`  
- `PORT` (default `3000`)

For cover uploads, set:

- `GCP_PROJECT_ID`  
- `GCS_BUCKET_NAME`  
- `GCP_KEY_FILE` — path to the service account JSON key (or use `GOOGLE_APPLICATION_CREDENTIALS`)

Never commit `.env` or key files (see `.gitignore`).

### 3. Create database

Ensure PostgreSQL is running, then:

```bash
npm run db:create
```

If `db:create` fails (permissions), create the database manually:

```sql
CREATE DATABASE book_library_dev;
```

### 4. Migrate and seed

```bash
npm run db:migrate
npm run db:seed
```

Sample data: **5** authors, **10** categories, **20** books, plus category links.

### 5. Run the server

```bash
npm start
```

Development with auto-restart:

```bash
npm run dev
```

Health check: `GET http://localhost:3000/health`  
API base: `http://localhost:3000/api`

## API summary

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/authors` | Create author |
| GET | `/api/authors` | List authors (`page`, `limit`) |
| GET | `/api/authors/:id` | Author + books |
| PUT | `/api/authors/:id` | Update author |
| DELETE | `/api/authors/:id` | Soft-delete author (204) |
| POST | `/api/categories` | Create category |
| GET | `/api/categories` | List categories |
| GET | `/api/categories/:id` | Category + books |
| PUT | `/api/categories/:id` | Update category |
| DELETE | `/api/categories/:id` | Delete category (204) |
| POST | `/api/books` | Create book (`categoryIds` optional) |
| GET | `/api/books` | List books + filters + pagination |
| GET | `/api/books/search` | Search (`q` required) |
| POST | `/api/books/bulk` | Bulk create (`{ "books": [...] }`) |
| GET | `/api/books/:id` | Book + author + categories |
| PUT | `/api/books/:id` | Update book |
| DELETE | `/api/books/:id` | Delete book (204) |
| POST | `/api/books/:id/cover` | Multipart field `cover` |
| DELETE | `/api/books/:id/cover` | Remove cover (204) |
| GET | `/api/stats` | Counts and breakdowns |

### Error format

```json
{
  "success": false,
  "error": {
    "message": "Human-readable message",
    "code": "ERROR_CODE",
    "details": {}
  }
}
```

Stack traces are omitted in production responses except where noted for debugging.

## Project layout

```
book-library-api/
├── postman/
│   └── Book-Library-API.postman_collection.json
├── src/
│   ├── app.js
│   ├── config/
│   │   └── database.js      # Sequelize CLI + ORM env config
│   ├── controllers/
│   ├── docs/
│   ├── middleware/
│   ├── migrations/
│   ├── models/
│   ├── routes/
│   ├── seeders/
│   ├── services/
│   ├── utils/
│   └── validators/
├── logs/                    # created at runtime (gitignored)
├── .env.example
├── .sequelizerc
└── package.json
```

## Database behavior notes

- **Authors** use **paranoid** deletion (`deletedAt`). Destroying an author hides the row; existing books still reference that `authorId`.  
- **Books** use `ON DELETE RESTRICT` toward authors: you cannot hard-delete an author row while books reference it (soft delete avoids this).  
- **Categories**: deleting a category removes related `BookCategories` rows (CASCADE); books remain.  

## Scripts

| Script | Description |
|--------|-------------|
| `npm start` | Start API |
| `npm run dev` | Nodemon |
| `npm run db:create` | Create DB (from config) |
| `npm run db:migrate` | Run migrations |
| `npm run db:migrate:undo` | Undo all migrations |
| `npm run db:seed` | Run seeders |
| `npm run db:seed:undo` | Undo all seeders |

## Testing with Postman

1. Import `postman/Book-Library-API.postman_collection.json`.  
2. Set collection variables `authorId`, `categoryId`, `bookId` from seeded IDs or from create responses.  
3. For **Upload Cover**, choose an image file in the `cover` form field after configuring GCS in `.env`.

## License

ISC (default npm license; adjust as needed).
