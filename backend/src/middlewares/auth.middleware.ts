import { NextFunction, Response } from "express";
import { verify, sign } from "jsonwebtoken";
import { SECRET_KEY, REFRESH_SECRET_KEY } from "@config";
import { HttpException } from "@exceptions/HttpException";
import { DataStoredInToken, RequestWithUser } from "@interfaces/auth.interface";
import userModel from "@models/users.model";
import AuthService from "../services/auth.service";

const authMiddleware = async (
    req: RequestWithUser,
    res: Response,
    next: NextFunction
) => {
    try {
        const accessToken =
            req.cookies["Authorization"] ||
            (req.header("Authorization")
                ? req.header("Authorization").split("Bearer ")[1]
                : null);
        const refreshToken = req.cookies["Refresh"] || null;

        if (accessToken) {
            try {
                const secretKey: string = SECRET_KEY;
                const verificationResponse = (await verify(
                    accessToken,
                    secretKey
                )) as DataStoredInToken;
                const userId = verificationResponse._id;
                const findUser = await userModel.findById(userId);

                if (findUser) {
                    req.user = findUser;
                    next();
                } else {
                    next(new HttpException(401, "Wrong authentication token"));
                }
            } catch (error) {
                if (refreshToken) {
                    try {
                        const refreshSecretKey: string = REFRESH_SECRET_KEY;
                        const refreshVerificationResponse = (await verify(
                            refreshToken,
                            refreshSecretKey
                        )) as DataStoredInToken;
                        const userId = refreshVerificationResponse._id;
                        const findUser = await userModel.findById(userId);

                        if (findUser) {
                            const authService = new AuthService();
                            const newAccessToken =
                                authService.createToken(findUser);

                            console.log("newAccessToken", newAccessToken);
                            res.setHeader("Set-Cookie", [
                                `Authorization=${newAccessToken}; HttpOnly; Path=/;`,
                                `Refresh=${refreshToken}; HttpOnly; Path=/;`,
                            ]);
                            req.user = findUser;
                            next();
                        } else {
                            next(
                                new HttpException(
                                    401,
                                    "Wrong authentication token"
                                )
                            );
                        }
                    } catch (refreshError) {
                        next(
                            new HttpException(
                                401,
                                "Wrong authentication token2"
                            )
                        );
                    }
                } else {
                    next(new HttpException(401, "Wrong authentication token"));
                }
            }
        } else {
            if (refreshToken) {
                try {
                    const refreshSecretKey: string = REFRESH_SECRET_KEY;
                    const refreshVerificationResponse = (await verify(
                        refreshToken,
                        refreshSecretKey
                    )) as DataStoredInToken;
                    const userId = refreshVerificationResponse._id;
                    const findUser = await userModel.findById(userId);

                    if (findUser) {
                        const authService = new AuthService();
                        const newAccessToken =
                            authService.createToken(findUser);

                        const cookie = authService.createCookie(newAccessToken);
                        res.setHeader("Set-Cookie", [cookie]);
                        req.user = findUser;
                        next();
                    } else {
                        next(
                            new HttpException(
                                401,
                                "Wrong authentication token4"
                            )
                        );
                    }
                } catch (refreshError) {
                    next(new HttpException(401, "Wrong authentication token"));
                }
            } else {
                next(new HttpException(401, "Wrong authentication token"));
            }
        }
    } catch (error) {
        next(new HttpException(401, "Wrong authentication token"));
    }
};

export default authMiddleware;
