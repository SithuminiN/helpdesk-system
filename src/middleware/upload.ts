// Image upload for mobile (multipart field name: "file"). Max 5 MB, images only.
import multer from 'multer';
import path from 'path';
import crypto from 'crypto';
import fs from 'fs';
import { HttpError } from '../utils/httpError';

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR ?? 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const ALLOWED: Record<string, string> = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

export const uploadImage = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    // random server-side name: never trust the client's file name for the path
    filename: (_req, file, cb) => cb(null, crypto.randomBytes(16).toString('hex') + ALLOWED[file.mimetype]),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) =>
    ALLOWED[file.mimetype] ? cb(null, true) : cb(new HttpError(400, 'INVALID_FILE_TYPE', 'Only JPG, PNG or WEBP images are allowed')),
}).single('file');
