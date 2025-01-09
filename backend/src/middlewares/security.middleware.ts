import { Request, Response, NextFunction } from "express";

const securityMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    res.setHeader(
        "Content-Security-Policy",
        "default-src 'self'; " +
            "img-src 'self' data: https://res.cloudinary.com; " +
            "style-src 'self' 'unsafe-inline'; " +
            "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
            "connect-src 'self' https://res.cloudinary.com; " +
            "font-src 'self' data:;"
    );
    next();
};

export default securityMiddleware;
