import { User } from "./users.interface";

export interface Session {
    id: string;
    user: User;
    sessionType: string;
    sessionStart: Date;
    sessionEnd: Date;
    sessionHours: number;
    sessionMinutes: number;
    sessionSeconds: number;
}
