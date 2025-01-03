import { User } from "./users.interface";
import { Boards } from "./boards.interface";

interface BaseTimer {
    id: string;
    workHours: number;
    workMinutes: number;
    workSeconds: number;
    breakHours: number;
    breakMinutes: number;
    breakSeconds: number;
    autoRestart: boolean;
}

export interface PersonalTimer extends BaseTimer {
    user: string;
    type: "personal";
}

export interface BoardTimer extends BaseTimer {
    user: string;
    board: string;
    type: "board";
}

export type Timer = PersonalTimer | BoardTimer;
