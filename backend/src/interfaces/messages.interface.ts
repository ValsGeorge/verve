import { User } from "./users.interface";
import { Rooms } from "./rooms.interface";

export interface Messages {
    id: string;
    content: string;
    user: User;
    room: Rooms;
    createdAt: Date;
    updatedAt: Date;
    seenBy: User[];
}

export interface DirectMessages {
    id: string;
    content: string;
    sender: User;
    receiver: User;
    createdAt: Date;
    updatedAt: Date;
}
