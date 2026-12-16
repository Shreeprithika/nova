import multer from 'multer';
import path from 'node:path';
import { UPLOAD_DIR } from './store.js';

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase().slice(0, 6) || '.bin';
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`);
  },
});

const allowed = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.pdf']);

export const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.has(ext)) return cb(new Error('Only JPG, PNG, WebP, GIF or PDF files are allowed.'));
    cb(null, true);
  },
});
