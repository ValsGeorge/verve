import { Request, Response, NextFunction } from 'express';
import 'multer';

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export const validateFile = async (req: Request, res: Response, next: NextFunction) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded.' });
  }

  // Check file size
  if (req.file.size > MAX_FILE_SIZE) {
    return res.status(400).json({ message: 'File size exceeds 5MB limit.' });
  }

  try {
    // Check MIME type from multer
    if (!ALLOWED_MIME_TYPES.includes(req.file.mimetype)) {
      return res.status(400).json({ message: 'Invalid file type.' });
    }

    next();
  } catch (error) {
    return res.status(500).json({ message: 'Error validating file.' });
  }
};
