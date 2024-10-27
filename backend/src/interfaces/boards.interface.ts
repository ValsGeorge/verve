import { User } from "./users.interface";

export interface Boards {
    id: string;
    name: string;
    description: string;
    owner: User;
    members: User[];
    createdAt: Date;
    updatedAt: Date;
}
