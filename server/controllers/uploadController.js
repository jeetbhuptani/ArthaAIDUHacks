import fs from 'fs';
import path from 'path';
import Tesseract from 'tesseract.js';
import { analyzeDocument } from '../services/documentParserService.js';

export const uploadFile = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({error: 'No file uploaded.'});
  }

  const filePath = req.file.path;
  console.log(`Processing file at: ${filePath}`);
  try {
    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found at path: ${filePath}`);
    }
    // Perform OCR
    const { data: { text } } = await Tesseract.recognize(filePath, 'eng', {
      logger: m => console.log(m) // log OCR progress
    });
    // Analyze the extracted text
    const analysis = analyzeDocument(text);
    // Send response before cleanup
    res.json({ text, ...analysis });
  } catch (error) {
    console.error('OCR or Parsing error:', error);
    res.status(500).json({ error: 'OCR or Parsing Failed', details: error.message });
  } finally {
    // Clean up temp file in finally block to ensure it always runs
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        console.log('Temp file cleaned up:', filePath);
      }
    } catch (cleanupError) {
      console.error('Error cleaning up temp file:', cleanupError);
    }
  }
};