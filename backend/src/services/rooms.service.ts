import { CreateRoomDto } from "@/dtos/rooms.dto";
import { Rooms } from "@/interfaces/rooms.interface";
import roomModel from "@/models/rooms.model";
import { HttpException } from "@/exceptions/HttpException";
import { isEmpty } from "@/utils/util";
import { Types } from "mongoose";
import { User } from "@/interfaces/users.interface";
import userService from "@/services/users.service";

class RoomService {
    public rooms = roomModel;

    public userService = userService;

    public async findAllRoom(): Promise<Rooms[]> {
        const rooms: Rooms[] = await this.rooms.find();
        return rooms;
    }

    public async findRoomById(roomId: string): Promise<Rooms> {
        if (isEmpty(roomId)) throw new HttpException(400, "Room Id is empty");

        const findRoom: Rooms = await this.rooms.findOne({ _id: roomId });
        if (!findRoom) throw new HttpException(404, "Room not found");

        return findRoom;
    }

    public async findAllRoomByUserId(userID: string): Promise<Rooms[]> {
        if (isEmpty(userID)) throw new HttpException(400, "User is empty");
        const user: User = await new userService().findUserById(userID);

        if (!user) throw new HttpException(404, "User not found");

        const rooms: Rooms[] = await this.rooms.find({
            where: { members: user },
        });

        if (!rooms) throw new HttpException(404, "Room not found");

        return rooms;
    }

    public async findRoomByHostId(userId: string): Promise<Rooms> {
        if (isEmpty(userId)) throw new HttpException(400, "User Id is empty");

        const user: User = await new userService().findUserById(userId);

        if (!user) throw new HttpException(404, "User not found");

        console.log(user);
        const findRoom: Rooms = await this.rooms.findOne({ host: user });

        if (!findRoom) throw new HttpException(404, "Room not found");

        return findRoom;
    }

    public async findRoomByUserId(userId: string): Promise<Rooms> {
        if (isEmpty(userId)) throw new HttpException(400, "User Id is empty");

        const user: User = await new userService().findUserById(userId);

        if (!user) throw new HttpException(404, "User not found");

        const findRoom: Rooms = await this.rooms.findOne({ members: user });
        if (!findRoom) throw new HttpException(404, "Room not found");

        return findRoom;
    }

    public async findRoomByCode(code: string): Promise<Rooms> {
        if (isEmpty(code)) throw new HttpException(400, "Code is empty");

        const findRoom: Rooms = await this.rooms.findOne({ code: code });
        if (!findRoom) throw new HttpException(404, "Room not found");

        return findRoom;
    }

    public async createRoom(
        roomData: CreateRoomDto,
        userID: string
    ): Promise<Rooms> {
        if (isEmpty(roomData))
            throw new HttpException(400, "Room data is empty");

        const user = await new userService().findUserById(userID);

        if (!user) throw new HttpException(404, "User not found");

        // create a random 6 digit code that is unique
        const code = Math.floor(100000 + Math.random() * 900000).toString();

        const roomDataWithDefaultValues = {
            ...roomData,
            code: code,
            host: user,
            members: [user],
            created_at: new Date(),
            updated_at: new Date(),
        };

        const createRoomData: Rooms = await this.rooms.create(
            roomDataWithDefaultValues
        );
        return createRoomData;
    }

    public async joinRoom(roomId: string, userId: string): Promise<Rooms> {
        if (isEmpty(roomId) || isEmpty(userId))
            throw new HttpException(400, "Room Id or User Id is empty");

        const findRoom: Rooms = await this.rooms.findOne({ _id: roomId });
        if (!findRoom) throw new HttpException(404, "Room not found");

        const user: User = await new userService().findUserById(userId);

        if (!user) throw new HttpException(404, "User not found");

        findRoom.members.push(user);
        const updatedRoom: Rooms = await this.rooms.findByIdAndUpdate(roomId, {
            members: findRoom.members,
        });
        return updatedRoom;
    }

    public async leaveRoom(roomId: string, userId: string): Promise<Rooms> {
        if (isEmpty(roomId) || isEmpty(userId))
            throw new HttpException(400, "Room Id or User Id is empty");

        const findRoom: Rooms = await this.rooms.findOne({ _id: roomId });
        if (!findRoom) throw new HttpException(404, "Room not found");

        const user: User = await new userService().findUserById(userId);

        if (!user) throw new HttpException(404, "User not found");

        findRoom.members = findRoom.members.filter(
            (member) => !new Types.ObjectId(member.id).equals(user.id)
        );
        const updatedRoom: Rooms = await this.rooms.findByIdAndUpdate(roomId, {
            members: findRoom.members,
        });
        return updatedRoom;
    }

    public async updateRoom(
        roomId: string,
        roomData: CreateRoomDto
    ): Promise<Rooms> {
        if (isEmpty(roomData))
            throw new HttpException(400, "Room data is empty");

        const findRoom: Rooms = await this.rooms.findOne({ _id: roomId });
        if (!findRoom) throw new HttpException(404, "Room not found");

        const updatedRoom: Rooms = await this.rooms.findByIdAndUpdate(roomId, {
            roomData,
        });
        return updatedRoom;
    }

    public async deleteRoom(roomId: string): Promise<Rooms> {
        const findRoom: Rooms = await this.rooms.findOne({ _id: roomId });
        if (!findRoom) throw new HttpException(404, "Room not found");

        const deletedRoom: Rooms = await this.rooms.findByIdAndDelete(roomId);
        return deletedRoom;
    }
}

export default RoomService;
