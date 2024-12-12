import { User } from "./users.interface";
import { Boards } from "./boards.interface";

export interface Timer {
    id: string;
    workHours: number;
    workMinutes: number;
    workSeconds: number;
    breakHours: number;
    breakMinutes: number;
    breakSeconds: number;
    user: User;
    board: Boards;
    autoRestart: boolean;
}
