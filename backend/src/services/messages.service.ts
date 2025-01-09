import { CreateMessageDto } from "../dtos/messages.dto";
import { Messages } from "../interfaces/messages.interface";
import messageModel from "../models/messages.model";
import { HttpException } from "../exceptions/HttpException";
import { isEmpty } from "../utils/util";
import { Types } from "mongoose";
import { User } from "../interfaces/users.interface";
import userService from "./users.service";
import { Boards } from "../interfaces/boards.interface";

class MessageService {
    public messages = messageModel;

    public userService = userService;

    public async findMessageById(messageId: string): Promise<Messages> {
        if (isEmpty(messageId))
            throw new HttpException(400, "Message Id is empty");

        const findMessage: Messages = await this.messages
            .findOne({
                _id: messageId,
            })
            .populate("user", "-password")
            .populate("seenBy", "-password");
        if (!findMessage) throw new HttpException(404, "Message not found");

        return findMessage;
    }

    public async findAllMessagesByboardId(
        boardId: string,
        skip: number = 0
    ): Promise<Messages[]> {
        if (isEmpty(boardId)) throw new HttpException(400, "Board Id is empty");
        if (!Types.ObjectId.isValid(boardId))
            throw new HttpException(400, "Invalid board ID");

        const messages: Messages[] = await this.messages
            .find({ board: boardId })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(50)
            .populate("user", "-password")
            .populate("seenBy", "-password");

        console.log("messages", messages);

        return messages.reverse();
    }

    public async createMessage(
        messageData: CreateMessageDto
    ): Promise<Messages> {
        if (isEmpty(messageData))
            throw new HttpException(400, "Message data is empty");

        const createMessageData: Messages = await (
            await this.messages.create({
                ...messageData,
                board: new Types.ObjectId(messageData.boardId),
                createdAt: new Date(),
                updatedAt: new Date(),
            })
        ).populate("user", "-password");

        return createMessageData;
    }

    public async updateMessage(
        messageId: string,
        messageData: CreateMessageDto
    ): Promise<Messages> {
        if (isEmpty(messageData))
            throw new HttpException(400, "Message data is empty");
        const findMessage: Messages = await this.messages.findOne({
            _id: messageId,
        });

        if (!findMessage) throw new HttpException(404, "Message not found");

        const updateMessageById: Messages = await this.messages
            .findByIdAndUpdate(
                { _id: new Types.ObjectId(messageId) },
                { content: messageData.content, updatedAt: new Date() },
                { new: true }
            )
            .populate("user", "-password");

        if (!updateMessageById)
            throw new HttpException(404, "Message not found");

        return updateMessageById;
    }

    public async deleteMessage(messageId: string): Promise<Messages> {
        if (isEmpty(messageId))
            throw new HttpException(400, "Message Id is empty");

        const deleteMessageData: Messages =
            await this.messages.findByIdAndDelete(messageId);
        if (!deleteMessageData)
            throw new HttpException(404, "Message not found");

        return deleteMessageData;
    }

    public async markMessageAsSeen(id: string, user: User): Promise<Messages> {
        if (isEmpty(id)) throw new HttpException(400, "Message Id is empty");
        const findMessage: Messages = await this.messages.findOne({
            _id: id,
        });

        if (!findMessage) throw new HttpException(404, "Message not found");

        // check if user has already seen the message
        if (findMessage.seenBy.includes(user)) {
            return findMessage;
        } else {
            const markMessageAsSeen: Messages = await this.messages
                .findByIdAndUpdate(
                    { _id: id },
                    { $push: { seenBy: user } },
                    { new: true }
                )
                .populate("user")
                .populate("seenBy");
            return markMessageAsSeen;
        }
    }
}

export default MessageService;
