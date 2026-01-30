import express from 'express';
import multer from 'multer';
import os from 'os';
import { uploadFile } from '../controllers/uploadController.js';

const router = express.Router();
const upload = multer({ 
  dest: os.tmpdir(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});
router.post('/', upload.single('file'), uploadFile);

export default router;