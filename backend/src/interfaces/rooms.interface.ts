import { User } from "./users.interface";

export interface Rooms {
    id: string;
    name: string;
    code: string;
    host: User;
    members: User[];
    createdAt: Date;
    updatedAt: Date;
}
