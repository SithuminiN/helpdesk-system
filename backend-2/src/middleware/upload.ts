import { Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { MAX_FILE_BYTES } from '../utils/fileType';

const single = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_BYTES, files: 1, fields: 2 },
}).single('file');

export function uploadFile(req: Request, res: Response, next: NextFunction) {
  single(req, res, (err: unknown) => {
    if (!err) return next();
    const tooLarge = (err as { code?: string }).code === 'LIMIT_FILE_SIZE';
    res.status(400).json({
      success: false,
      message: 'Invalid input',
      errors: [
        { field: 'file', message: tooLarge ? 'The file must be 5 MB or smaller' : 'Upload failed' },
      ],
    });
  });
}
