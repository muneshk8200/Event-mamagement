import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';

const uploadDirectory = process.env.UPLOAD_DIR || 'uploads';
fs.mkdirSync(uploadDirectory, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, callback) => callback(null, uploadDirectory),
  filename: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    callback(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`);
  }
});

const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const imageUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (!allowed.has(file.mimetype)) return callback(new Error('Only JPG, PNG and WEBP images are allowed'));
    callback(null, true);
  }
});
