import { NextFunction, Response } from "express";
import { Request } from "@interfaces/req.interface";
import { Rooms } from "@/interfaces/rooms.interface";
import { HttpException } from "@exceptions/HttpException";
import RoomService from "@/services/rooms.service";
import { CreateRoomDto } from "@/dtos/rooms.dto";
import UserService from "@/services/users.service";

class RoomsController {
    public roomService = new RoomService();
    public userService = new UserService();

    public getRooms = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const findAllRoomsData: Rooms[] =
                await this.roomService.findAllRoomByUserId(req.user.id);

            res.status(200).json(findAllRoomsData);
        } catch (error) {
            next(error);
        }
    };

    public getRoomById = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const roomId: string = req.params.id;
            const findOneRoomData: Rooms = await this.roomService.findRoomById(
                roomId
            );

            res.status(200).json(findOneRoomData);
        } catch (error) {
            next(error);
        }
    };

    getRoomByUserId = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const userId: string = req.params.id;
            const findOneRoomData: Rooms =
                await this.roomService.findRoomByUserId(userId);

            res.status(200).json(findOneRoomData);
        } catch (error) {
            next(error);
        }
    };

    public createRoom = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const roomData: CreateRoomDto = req.body;

            const createRoomData: Rooms = await this.roomService.createRoom(
                roomData,
                req.user.id
            );

            res.status(201).json(createRoomData);
        } catch (error) {
            next(error);
        }
    };

    public joinRoom = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const { code } = req.body;

            if (!code) throw new HttpException(400, "Code is required");

            const room: Rooms = await this.roomService.findRoomByCode(code);

            if (!room) throw new HttpException(404, "Room not found");

            const user = await this.userService.findUserById(req.user.id);

            if (!user) throw new HttpException(404, "User not found");

            const updatedRoom: Rooms = await this.roomService.joinRoom(
                room.id,
                user.id
            );

            res.status(200).json(updatedRoom);
        } catch (error) {
            next(error);
        }
    };

    public leaveRoom = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const user = await this.userService.findUserById(req.user.id);

            if (!user) throw new HttpException(404, "User not found");

            const room: Rooms = await this.roomService.findRoomByUserId(
                user.id
            );

            if (!room) throw new HttpException(404, "Room not found");
            
            const updatedRoom: Rooms = await this.roomService.leaveRoom(
                room.id,
                user.id
            );

            res.status(200).json(updatedRoom);
        } catch (error) {
            next(error);
        }
    }

    public updateRoom = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const roomId: string = req.params.id;
            const roomData: CreateRoomDto = req.body;

            const updateRoomData: Rooms = await this.roomService.updateRoom(
                roomId,
                roomData
            );

            res.status(200).json(updateRoomData);
        } catch (error) {
            next(error);
        }
    };

    public deleteRoom = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const roomId: string = req.params.id;
            const deleteRoomData: Rooms = await this.roomService.deleteRoom(
                roomId
            );

            res.status(200).json(deleteRoomData);
        } catch (error) {
            next(error);
        }
    };
}

export default RoomsController;
