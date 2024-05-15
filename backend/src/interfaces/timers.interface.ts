import { User } from "./users.interface";

export interface Timer {
    id: string;
    work_hours: number;
    work_minutes: number;
    work_seconds: number;
    break_hours: number;
    break_minutes: number;
    break_seconds: number;
    user: User;
    auto_restart: boolean;
}
