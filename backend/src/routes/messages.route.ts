import { Router } from "express";
import MessagesController from "@/controllers/messages.controller";
import { CreateMessageDto } from "@/dtos/messages.dto";
import { Routes } from "@interfaces/routes.interface";
import validationMiddleware from "@/middlewares/validation.middleware";
import authMiddleware from "@/middlewares/auth.middleware";

class MessagesRoute implements Routes {
    public path = "/messages";
    public router = Router();
    public messagesController = new MessagesController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.get(
            `${this.path}/:roomId`,
            authMiddleware,
            this.messagesController.getMessages
        );
        this.router.post(
            `${this.path}`,
            authMiddleware,
            validationMiddleware(CreateMessageDto, "body"),
            this.messagesController.createMessage
        );
        this.router.delete(
            `${this.path}/:id`,
            authMiddleware,
            this.messagesController.deleteMessage
        );
    }
}

export default MessagesRoute;
