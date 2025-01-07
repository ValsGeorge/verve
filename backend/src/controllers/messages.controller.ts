import { NextFunction, Response } from "express";
import { RequestWithUser } from "@interfaces/auth.interface";
import { Messages } from "@interfaces/messages.interface";
import { HttpException } from "@exceptions/HttpException";
import MessageService from "@services/messages.service";
import { CreateMessageDto } from "@dtos/messages.dto";
import UserService from "@services/users.service";

class MessagesController {
    public messageService = new MessageService();
    public userService = new UserService();

    public getMessages = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const boardId: string = req.params.boardId;
            const skip: number = Number(req.params.skip);

            const findAllMessagesData: Messages[] =
                await this.messageService.findAllMessagesByboardId(
                    boardId,
                    skip
                );

            res.status(200).json(findAllMessagesData);
        } catch (error) {
            next(error);
        }
    };

    public deleteMessage = async (
        req: RequestWithUser,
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
