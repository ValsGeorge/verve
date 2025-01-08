import { Request } from "express";
import { User } from "@interfaces/users.interface";

export interface RequestWithUser extends Request {
    user: User;
    header: any;
    params: any;
    body: any;
    cookies: any;
    file?: any;
}
