import { User } from "./users.interface";

export interface Timer {
    id: string;
    workHours: number;
    workMinutes: number;
    workSeconds: number;
    breakHours: number;
    breakMinutes: number;
    breakSeconds: number;
    user: User;
    autoRestart: boolean;
}
