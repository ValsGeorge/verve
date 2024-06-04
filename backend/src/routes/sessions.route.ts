import { Router } from "express";
import SessionsController from "@controllers/sessions.controller";
import { CreateSessionDto } from "@dtos/sessions.dto";
import { Routes } from "@interfaces/routes.interface";
import validationMiddleware from "@middlewares/validation.middleware";
import authMiddleware from "@/middlewares/auth.middleware";

class SessionsRoute implements Routes {
    public path = "/sessions";
    public router = Router();
    public sessionsController = new SessionsController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.get(
            `${this.path}`,
            authMiddleware,
            this.sessionsController.getSessions
        );
        this.router.post(
            `${this.path}`,
            authMiddleware,
            validationMiddleware(CreateSessionDto, "body"),
            this.sessionsController.createSession
        );
        this.router.get(
            `${this.path}/user`,
            authMiddleware,
            this.sessionsController.getSessionsByUserId
        );
        this.router.get(
            `${this.path}/:id`,
            authMiddleware,
            this.sessionsController.getSessionById
        );
    }
}

export default SessionsRoute;
