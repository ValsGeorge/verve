import { NextFunction, Request, Response } from "express";
import { CreateUserDto } from "@dtos/users.dto";
import { RequestWithUser } from "../types/express";
import { User } from "@interfaces/users.interface";
import AuthService from "@services/auth.service";
import UserService from "@/services/users.service";

class AuthController {
    public authService = new AuthService();
    public userService = new UserService();

    public signUp = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userData: CreateUserDto = req.body;
            const signUpUserData: User = await this.authService.signup(
                userData
            );

            res.status(201).json(signUpUserData);
        } catch (error) {
            next(error);
        }
    };

    public logIn = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const userData: CreateUserDto = req.body;
            const { cookie, refreshCookie, findUser } =
                await this.authService.login(userData);
            console.log("findUser3", findUser);

            // Set the access and refresh tokens as cookies in the response header
            res.setHeader("Set-Cookie", [refreshCookie]);

            res.status(200).json({ cookie, user: findUser });
        } catch (error) {
            next(error);
        }
    };

    public logOut = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const userData: User = req.user;
            await this.authService.logout(userData);

            res.setHeader("Set-Cookie", [
                "Auth=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0",
            ]);
            res.status(200).json({ message: "Logged out" });
        } catch (error) {
            next(error);
        }
    };

    public refreshToken = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const refreshToken = req.cookies["Auth"];
            const authService = new AuthService();
            const tokenData = await authService.verifyRefreshToken(
                refreshToken
            );

            const findUser: User = await this.userService.findUserById(
                tokenData._id
            );

            // Transform the user object to match the interface
            const userResponse = {
                id: findUser.id.toString(),
                username: findUser.username,
                email: findUser.email,
                profilePicture: findUser.profilePicture,
                createdAt: findUser.createdAt,
                updatedAt: findUser.updatedAt,
            };

            const newAccessToken = authService.createToken(findUser);

            res.status(200).json({
                accessToken: newAccessToken.token,
                user: userResponse,
            });
        } catch (error) {
            next(error);
        }
    };
}

export default AuthController;
