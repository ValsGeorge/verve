import { NextFunction, Request, Response } from "express";
import { CreateUserDto } from "@dtos/users.dto";
import { RequestWithUser } from "@interfaces/auth.interface";
import { User } from "@interfaces/users.interface";
import AuthService from "@services/auth.service";

class AuthController {
    public authService = new AuthService();

    public checkLogin = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const userData: User = req.user;
            const checkLoginUserData: User = await this.authService.checkLogin(
                userData
            );
            res.status(200).json(checkLoginUserData);
        } catch (error) {
            next(error);
        }
    };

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

            // Set the access and refresh tokens as cookies in the response header
            res.setHeader("Set-Cookie", [refreshCookie]);

            res.status(200).json({ cookie, findUser });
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
            const logOutUserData: User = await this.authService.logout(
                userData
            );

            res.setHeader("Set-Cookie", ["Authorization=; Max-age=0"]);
            res.status(200).json(logOutUserData);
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
            console.log("refreshToken route hit");
            const refreshToken = req.cookies["Refresh"];
            console.log("refreshToken", refreshToken);

            const authService = new AuthService();
            const tokenData = authService.verifyRefreshToken(refreshToken);

            const findUser: User = await this.authService.users.findById(
                (
                    await tokenData
                )._id
            );

            const newAccessToken = authService.createToken(findUser);
            console.log("newAccessToken", newAccessToken);

            // Optionally, implement refresh token rotation here
            // const newRefreshToken = authService.createRefreshToken(findUser);
            // const newRefreshCookie = authService.createRefreshCookie(newRefreshToken);

            // res.setHeader("Set-Cookie", [
            //     newAccessCookie /*, newRefreshCookie */,
            // ]);
            res.status(200).json({ accessToken: newAccessToken.token });
        } catch (error) {
            next(error);
        }
    };
}

export default AuthController;
