import { User } from "./users.interface";
import { Boards } from "./boards.interface";

export interface Labels {
    id: string;
    color: string;
    name?: string;
    user: User;
    board?: Boards;
}
