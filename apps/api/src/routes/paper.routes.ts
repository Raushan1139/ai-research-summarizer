import { Router } from 'express';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { PaperController } from '../controllers/paper.controller.js';
import { config } from '../config/index.js';

const router = Router();

// Ensure upload directory exists
if (!fs.existsSync(config.uploadDir)) {
  fs.mkdirSync(config.uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, config.uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF documents are accepted.'));
    }
  }
});

router.post('/', upload.single('file'), PaperController.uploadPaper);
router.get('/', PaperController.listPapers);
router.get('/:id', PaperController.getPaper);
router.get('/:id/chunks', PaperController.getChunks);
router.delete('/:id', PaperController.deletePaper);

export default router;
