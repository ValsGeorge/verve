import { Router } from "express";
import RoomsController from "@/controllers/rooms.controller";
import { CreateRoomDto } from "@/dtos/rooms.dto";
import { Routes } from "@interfaces/routes.interface";
import validationMiddleware from "@middlewares/validation.middleware";
import authMiddleware from "@/middlewares/auth.middleware";

class RoomsRoute implements Routes {
    public path = "/rooms";
    public router = Router();
    public roomsController = new RoomsController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.get(
            `${this.path}`,
            authMiddleware,
            this.roomsController.getRooms
        );
        this.router.get(
            `${this.path}/user/:id`,
            authMiddleware,
            this.roomsController.getRoomByUserId
        );
        this.router.post(
            `${this.path}`,
            authMiddleware,
            validationMiddleware(CreateRoomDto, "body"),
            this.roomsController.createRoom
        );
        this.router.post(
            `${this.path}/join`,
            authMiddleware,
            this.roomsController.joinRoom
        );
        this.router.post(
            `${this.path}/leave`,
            authMiddleware,
            this.roomsController.leaveRoom
        );
        this.router.get(
            `${this.path}/:id`,
            authMiddleware,
            this.roomsController.getRoomById
        );
        this.router.delete(
            `${this.path}/:id`,
            authMiddleware,
            this.roomsController.deleteRoom
        );
    }
}

export default RoomsRoute;
