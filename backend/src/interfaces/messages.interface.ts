import { User } from "./users.interface";
import { Rooms } from "./rooms.interface";

export interface Messages {
    id: string;
    content: string;
    user: User;
    room: Rooms;
    created_at: Date;
    updated_at: Date;
}

export interface DirectMessages {
    id: string;
    content: string;
    sender: User;
    receiver: User;
    created_at: Date;
    updated_at: Date;
}
