import { Request } from "express";
import { User } from "@interfaces/users.interface";
import { ParamsDictionary } from "express-serve-static-core";
import { ParsedQs } from "qs";

export interface DataStoredInToken {
    _id: string;
}

export interface TokenData {
    token: string;
    expiresIn: number;
}

export interface RequestWithUser
    extends Request<ParamsDictionary, any, any, ParsedQs> {
    user: User;
    file?: any;
}
