import { NextFunction, Request, Response } from 'express';
import { MulterError } from 'multer';
import { HttpException } from '@exceptions/HttpException';
import { logger } from '@utils/logger';

// Anything can be thrown: an HttpException, another Error, a plain object
// (Cloudinary errors), or even a string (Cloudinary throws "Must supply api_key").
const errorMiddleware = (error: unknown, req: Request, res: Response, next: NextFunction) => {
  const status = statusOf(error);
  const cause = describe(error);

  logger.error(`[${req.method}] ${req.path} >> StatusCode:: ${status}, Message:: ${cause}`);
  if (status >= 500 && error instanceof Error && error.stack) {
    logger.error(error.stack);
  }

  // Express can't change a response that has already started.
  if (res.headersSent) return next(error);

  // 4xx messages are written for the client ("Task not found"). 5xx causes are
  // internal (database errors, missing config), so they stay in the logs only.
  const message = status < 500 ? capitalize(cause) : 'Something went wrong. Please try again.';
  res.status(status).json({ message });
};

function statusOf(error: unknown): number {
  if (error instanceof HttpException && error.status) return error.status;

  // Upload limits from multer ("File too large", "Too many files") are the
  // client's fault, but MulterError has no status of its own.
  if (error instanceof MulterError) return 400;

  // Errors from express.json() (bad JSON, body too large) carry a 4xx status
  // and expose: true. Other libraries' status codes are not trusted: a
  // Cloudinary 401 passed through would make the frontend log the user out.
  if (isObject(error) && error.expose === true && typeof error.status === 'number') {
    return error.status;
  }

  return 500;
}

function describe(error: unknown): string {
  if (typeof error === 'string') return error;
  if (isObject(error) && typeof error.message === 'string' && error.message) return error.message;
  if (error instanceof Error) return error.name;

  try {
    return JSON.stringify(error);
  } catch {
    return String(error);
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default errorMiddleware;
