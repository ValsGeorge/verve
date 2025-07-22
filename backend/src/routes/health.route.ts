import { NextFunction, Request, Response } from 'express';
import { Routes } from '@interfaces/routes.interface';

class HealthRoute implements Routes {
  public path = '/health';
  public router = require('express').Router();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(
      `${this.path}`,
      (req: Request, res: Response, next: NextFunction) => {
        try {
          res.status(200).json({
            status: 'ok',
            message: 'Server is running',
            timestamp: new Date().toISOString(),
            environment: process.env.NODE_ENV || 'development',
            version: '1.0.0',
          });
        } catch (error) {
          next(error);
        }
      }
    );
  }
}

export default HealthRoute;
