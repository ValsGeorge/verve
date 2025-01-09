import { Request, Response, NextFunction } from "express";

const securityMiddleware = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    res.setHeader(
        "Content-Security-Policy",
        "default-src 'self'; img-src 'self' data: https://res.cloudinary.com; connect-src 'self' https://res.cloudinary.com"
    );
    next();
};

export default securityMiddleware;
