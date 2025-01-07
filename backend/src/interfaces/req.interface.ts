import { User } from "./users.interface";
import { Request as ExpressRequest } from "express";

export interface Request extends Omit<ExpressRequest, "header"> {
    user: User;
    file: any;
    header(name: string): string | string[] | undefined;
}
