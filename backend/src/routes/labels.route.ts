import { Router } from "express";
import LabelsController from "@/controllers/labels.controller";
import { Routes } from "@interfaces/routes.interface";
import authMiddleware from "@/middlewares/auth.middleware";
import { CreateLabelDto, UpdateLabelDto } from "@/dtos/labels.dto";
import validationMiddleware from "@/middlewares/validation.middleware";

class LabelsRoute implements Routes {
    public path = "/labels";
    public router = Router();
    public labelsController = new LabelsController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.get(
            `${this.path}/board/:boardId`,
            authMiddleware,
            this.labelsController.getLabelsByBoardId
        );
        this.router.get(
            `${this.path}/user/:userId`,
            authMiddleware,
            this.labelsController.getLabelsByUserId
        );
        this.router.get(
            `${this.path}/single/:labelId`,
            authMiddleware,
            this.labelsController.getLabelById
        );
        this.router.post(
            `${this.path}`,
            authMiddleware,
            validationMiddleware(CreateLabelDto, "body"),
            this.labelsController.createLabel
        );

        this.router.put(
            `${this.path}/:labelId`,
            authMiddleware,
            validationMiddleware(UpdateLabelDto, "body"),
            this.labelsController.updateLabel
        );
        this.router.delete(
            `${this.path}/:labelId`,
            authMiddleware,
            this.labelsController.deleteLabel
        );
    }
}

export default LabelsRoute;
