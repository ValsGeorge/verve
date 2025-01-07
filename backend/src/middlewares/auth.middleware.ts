import { NextFunction, Response } from "express";
import { verify } from "jsonwebtoken";
import { SECRET_KEY } from "@config";
import { HttpException } from "@exceptions/HttpException";
import { DataStoredInToken } from "@interfaces/auth.interface";
import { RequestWithUser } from "../types/express";
import userModel from "@models/users.model";

const authMiddleware = async (
    req: RequestWithUser,
    res: Response,
    next: NextFunction
) => {
    try {
        const accessToken =
            req.cookies["Authorization"] ||
            (req.headers["authorization"]
                ? req.headers["authorization"].split("Bearer ")[1]
                : null);
        if (!accessToken) {
            throw new HttpException(401, "Access token is missing");
        }

        try {
            const secretKey: string = SECRET_KEY;
            const verificationResponse = (await verify(
                accessToken,
                secretKey
            )) as DataStoredInToken;
            const userId = verificationResponse._id;
            const findUser = await userModel.findById(userId);

            if (!findUser) {
                throw new HttpException(401, "User not found");
            }

            req.user = findUser;
            next();
        } catch (error) {
            throw new HttpException(401, "Invalid access token");
        }
    } catch (error) {
        next(error);
    }
};

export default authMiddleware;
