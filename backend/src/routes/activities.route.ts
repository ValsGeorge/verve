import { Router } from "express";
import ActivitiesController from "@/controllers/activities.controller";
import { CreateActivityDto } from "@/dtos/activities.dto";
import { Routes } from "@interfaces/routes.interface";
import validationMiddleware from "@middlewares/validation.middleware";
import authMiddleware from "@/middlewares/auth.middleware";

class ActivitiesRoute implements Routes {
    public path = "/activities";
    public router = Router();
    public activitiesController = new ActivitiesController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.get(
            `${this.path}`,
            authMiddleware,
            this.activitiesController.getActivities
        );
        this.router.get(
            `${this.path}/:id`,
            authMiddleware,
            this.activitiesController.getActivityById
        );
        this.router.get(
            `${this.path}/task/:id`,
            authMiddleware,
            this.activitiesController.findAllActivitiesByTaskId
        );
        this.router.post(
            `${this.path}`,
            authMiddleware,
            validationMiddleware(CreateActivityDto, "body"),
            this.activitiesController.createActivity
        );
        this.router.put(
            `${this.path}/:id`,
            authMiddleware,
            validationMiddleware(CreateActivityDto, "body"),
            this.activitiesController.updateActivity
        );
        this.router.delete(
            `${this.path}/:id`,
            authMiddleware,
            this.activitiesController.deleteActivity
        );
    }
}

export default ActivitiesRoute;
