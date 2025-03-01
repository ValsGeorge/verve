import { Router } from "express";
import ChecklistController from "@/controllers/checklist.controller";
import { Routes } from "@interfaces/routes.interface";
import authMiddleware from "@/middlewares/auth.middleware";
import { CreateChecklistDto, UpdateChecklistDto } from "@/dtos/checklist.dto";
import validationMiddleware from "@/middlewares/validation.middleware";

class ChecklistsRoute implements Routes {
    public path = "/checklists";
    public router = Router();
    public checklistController = new ChecklistController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.get(
            `${this.path}/task/:taskId`,
            authMiddleware,
            this.checklistController.getChecklistsByTaskId
        );

        this.router.post(
            `${this.path}`,
            authMiddleware,
            validationMiddleware(CreateChecklistDto, "body"),
            this.checklistController.createChecklist
        );

        this.router.put(
            `${this.path}/:id`,
            authMiddleware,
            validationMiddleware(UpdateChecklistDto, "body"),
            this.checklistController.updateChecklist
        );

        this.router.delete(
            `${this.path}/:id`,
            authMiddleware,
            this.checklistController.deleteChecklist
        );

        this.router.delete(
            `${this.path}/:id`,
            authMiddleware,
            this.checklistController.deleteChecklist
        );
    }
}

export default ChecklistsRoute;
