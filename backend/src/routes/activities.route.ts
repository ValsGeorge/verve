import { Router } from 'express';
import ActivitiesController from '@/controllers/activities.controller';
import { Routes } from '@interfaces/routes.interface';
import authMiddleware from '@/middlewares/auth.middleware';

class ActivitiesRoute implements Routes {
  public path = '/activities';
  public router = Router();
  public activitiesController = new ActivitiesController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    // Only the task history route is exposed. The list/get/create/update/delete routes were removed (unused, and they had no access checks)
    this.router.get(`${this.path}/task/:id`, authMiddleware, this.activitiesController.findAllActivitiesByTaskId);
  }
}

export default ActivitiesRoute;
