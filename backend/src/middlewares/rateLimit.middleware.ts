import rateLimit from "express-rate-limit";
import { NextFunction, Request, Response } from "express";

// General rate limiter
export const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // limit each IP to 100 requests per windowMs
});

// Stricter rate limiter for file uploads
export const uploadLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 10, // limit each IP to 10 uploads per hour
    message: "Too many uploads from this IP, please try again after an hour.",
    standardHeaders: true,
    legacyHeaders: false,
});

// Stricter rate limiter for login attempts
export const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 attempts
    message: "Too many login attempts, please try again after 15 minutes",
    standardHeaders: true,
    legacyHeaders: false
});

// Custom error handler for rate limit
export const handleRateLimit = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (res.statusCode === 429) {
        return res.status(429).json({
            message: "Rate limit exceeded. Please try again later.",
            retryAfter: res.getHeader("Retry-After"),
        });
    }
    next();
};
