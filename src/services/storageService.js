'use strict';

const path = require('path');
const { Storage } = require('@google-cloud/storage');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');
const { InternalServerError } = require('../utils/errors');

let storage;
let bucket;

function getBucket() {
  const bucketName = process.env.GCS_BUCKET_NAME;
  const projectId = process.env.GCP_PROJECT_ID;
  const keyFile = process.env.GCP_KEY_FILE;

  if (!bucketName) {
    throw new InternalServerError('GCS_BUCKET_NAME is not configured');
  }

  if (!storage) {
    const options = {};
    if (projectId) options.projectId = projectId;
    if (keyFile) {
      options.keyFilename = path.isAbsolute(keyFile) ? keyFile : path.join(process.cwd(), keyFile);
    }
    storage = new Storage(options);
  }
  if (!bucket) {
    bucket = storage.bucket(bucketName);
  }
  return bucket;
}

/**
 * @param {Buffer} buffer
 * @param {string} mimetype
 * @param {string} [ext] file extension without dot
 * @returns {Promise<{ publicUrl: string, objectName: string }>}
 */
async function uploadBuffer(buffer, mimetype, ext = 'jpg') {
  const safeExt = String(ext).replace(/^\./, '').toLowerCase() || 'jpg';
  const objectName = `covers/${uuidv4()}.${safeExt}`;
  try {
    const b = getBucket();
    const file = b.file(objectName);
    await file.save(buffer, {
      metadata: { contentType: mimetype },
      resumable: false,
    });
    const bucketName = process.env.GCS_BUCKET_NAME;
    const publicUrl = `https://storage.googleapis.com/${bucketName}/${objectName}`;
    logger.info('GCS upload completed', { objectName });
    return { publicUrl, objectName };
  } catch (err) {
    logger.error('GCS upload failed', { message: err.message, stack: err.stack });
    throw new InternalServerError('Failed to upload file to cloud storage', {
      gcs: err.message,
    });
  }
}

/**
 * @param {string} coverImageUrl full URL or object path
 */
async function deleteByUrl(coverImageUrl) {
  if (!coverImageUrl) return;
  try {
    const b = getBucket();
    const bucketName = process.env.GCS_BUCKET_NAME;
    let objectName = coverImageUrl;
    const prefix = `https://storage.googleapis.com/${bucketName}/`;
    if (coverImageUrl.startsWith(prefix)) {
      objectName = decodeURIComponent(coverImageUrl.slice(prefix.length));
    } else if (coverImageUrl.startsWith('gs://')) {
      const parts = coverImageUrl.replace(`gs://${bucketName}/`, '');
      objectName = parts;
    }
    await b.file(objectName).delete({ ignoreNotFound: true });
    logger.info('GCS delete completed', { objectName });
  } catch (err) {
    logger.error('GCS delete failed', { message: err.message, stack: err.stack });
    throw new InternalServerError('Failed to delete file from cloud storage', {
      gcs: err.message,
    });
  }
}

module.exports = {
  uploadBuffer,
  deleteByUrl,
  getBucket,
};
