import { CreateMessageDto } from "../dtos/messages.dto";
import { Messages } from "../interfaces/messages.interface";
import messageModel from "../models/messages.model";
import { HttpException } from "../exceptions/HttpException";
import { isEmpty } from "../utils/util";
import { Types } from "mongoose";
import { User } from "../interfaces/users.interface";
import userService from "./users.service";
import { Rooms } from "../interfaces/rooms.interface";

class MessageService {
    public messages = messageModel;

    public userService = userService;

    public async findMessageById(messageId: string): Promise<Messages> {
        if (isEmpty(messageId))
            throw new HttpException(400, "Message Id is empty");

        const findMessage: Messages = await this.messages.findOne({
            _id: messageId,
        });
        if (!findMessage) throw new HttpException(404, "Message not found");

        return findMessage;
    }

    public async findAllMessagesByRoomId(roomId: string): Promise<Messages[]> {
        if (isEmpty(roomId)) throw new HttpException(400, "Room Id is empty");
        const messages: Messages[] = await this.messages.find({ room: roomId });
        return messages;
    }

    public async createMessage(
        messageData: CreateMessageDto
    ): Promise<Messages> {
        if (isEmpty(messageData))
            throw new HttpException(400, "Message data is empty");

        console.log("messageData", messageData);

        const createMessageData: Messages = await this.messages.create({
            ...messageData,
            room: new Types.ObjectId(messageData.roomId),
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        console.log("createMessageData", createMessageData);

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

        console.log("findMessage", findMessage);
        if (!findMessage) throw new HttpException(404, "Message not found");

        console.log("messageData", messageData);

        const updateMessageById: Messages =
            await this.messages.findByIdAndUpdate(
                { _id: new Types.ObjectId(messageId) },
                { content: messageData.content, updatedAt: new Date() },
                { new: true }
            );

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
}

export default MessageService;
