'use strict';

const multer = require('multer');
const path = require('path');
const { ValidationError } = require('../utils/errors');

const ALLOWED = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const MAX_BYTES = 5 * 1024 * 1024;

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: { fileSize: MAX_BYTES },
  fileFilter(req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED.has(ext)) {
      return cb(
        new ValidationError('Invalid file type. Allowed: jpg, jpeg, png, webp', {
          allowed: [...ALLOWED],
        })
      );
    }
    cb(null, true);
  },
});

function handleMulterUpload(req, res, next) {
  upload.single('cover')(req, res, (err) => {
    if (err) return next(err);
    if (!req.file) {
      return next(new ValidationError('Cover image file is required (field name: cover)', {}));
    }
    next();
  });
}

module.exports = { upload, handleMulterUpload, MAX_BYTES };
