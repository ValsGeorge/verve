import { User } from "./users.interface";
import { Boards } from "./boards.interface";

export interface Messages {
    id: string;
    content: string;
    user: User;
    board: Boards;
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
