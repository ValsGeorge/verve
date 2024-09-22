import { NextFunction, Response } from "express";
import { Request } from "@interfaces/req.interface";
import { Messages } from "@interfaces/messages.interface";
import { HttpException } from "@exceptions/HttpException";
import MessageService from "@services/messages.service";
import { CreateMessageDto } from "@dtos/messages.dto";
import UserService from "@services/users.service";
import RoomService from "@services/rooms.service";

class MessagesController {
    public messageService = new MessageService();
    public userService = new UserService();
    public roomService = new RoomService();

    public getMessages = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const roomId: string = req.params.roomId;
            const findAllMessagesData: Messages[] =
                await this.messageService.findAllMessagesByRoomId(roomId);

            res.status(200).json(findAllMessagesData);
        } catch (error) {
            next(error);
        }
    };

    public createMessage = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        console.log("createMessage", req.body);
        try {
            const messageData: CreateMessageDto = req.body;
            const userId: string = req.user.id;
            const roomId: string = messageData.roomId;
            const user = await this.userService.findUserById(userId);
            const room = await this.roomService.findRoomById(roomId);

            if (!user) throw new HttpException(404, "User not found");
            if (!room) throw new HttpException(404, "Room not found");

            const createMessageData: Messages =
                await this.messageService.createMessage(
                    messageData,
                    user,
                    room
                );

            res.status(201).json(createMessageData);
        } catch (error) {
            next(error);
        }
    };

    public deleteMessage = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const messageId: string = req.params.id;
            const userId: string = req.user.id;
            const findMessage: Messages =
                await this.messageService.findMessageById(messageId);

            if (!findMessage) throw new HttpException(404, "Message not found");
            if (findMessage.user.toString() !== userId)
                throw new HttpException(400, "You're not the author");

            const deleteMessageData: Messages =
                await this.messageService.deleteMessage(messageId);

            res.status(200).json(deleteMessageData);
        } catch (error) {
            next(error);
        }
    };
}

export default MessagesController;
