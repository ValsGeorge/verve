import { Router } from "express";
import AuthController from "@controllers/auth.controller";
import { CreateUserDto, LoginUserDto } from "@dtos/users.dto";
import { Routes } from "@interfaces/routes.interface";
import authMiddleware from "@middlewares/auth.middleware";
import validationMiddleware from "@middlewares/validation.middleware";
import { authLimiter } from "@/middlewares/rateLimit.middleware";

class AuthRoute implements Routes {
    public path = "/auth";
    public router = Router();
    public authController = new AuthController();

    constructor() {
        this.initializeRoutes();
    }

    private initializeRoutes() {
        this.router.post(
            `${this.path}/register`,
            validationMiddleware(CreateUserDto, "body"),
            this.authController.signUp
        );
        this.router.post(
            `${this.path}/login`,
            validationMiddleware(LoginUserDto, "body"),
            authLimiter,
            this.authController.logIn
        );
        this.router.post(
            `${this.path}/logout`,
            authMiddleware,
            this.authController.logOut
        );
        this.router.post(
            `${this.path}/refresh`,
            this.authController.refreshToken
        );
        this.router.post(
            `${this.path}/forgot-password`,
            this.authController.forgotPassword
        );
        this.router.post(
            `${this.path}/reset-password/:token`,
            this.authController.resetPassword
        );
        this.router.post(
            `${this.path}/forgot-username`,
            this.authController.forgotUsername
        );
        this.router.get(
            `${this.path}/validate-reset-token/:token`,
            this.authController.validateResetToken
        );
    }
}

export default AuthRoute;
