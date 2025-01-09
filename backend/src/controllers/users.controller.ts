import { NextFunction, Response } from "express";
import { RequestWithUser } from "../types/express";
import { CreateUserDto, UpdateUserDto } from "@dtos/users.dto";
import { User } from "@interfaces/users.interface";
import userService from "@services/users.service";
import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import path from "path";

class UsersController {
    public upload: multer.Multer;

    constructor() {
        // Configure Cloudinary
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET,
        });

        // Configure storage
        const storage = new CloudinaryStorage({
            cloudinary: cloudinary,
            params: async (req, file) => ({
                folder: "profile-pictures",
                allowedFormats: ["jpg", "png", "jpeg"],
                transformation: [{ width: 500, height: 500, crop: "limit" }],
                public_id: Date.now().toString(),
            }),
        });

        this.upload = multer({ storage: storage });
    }

    // Move the upload to an async initialization method
    async initialize() {
        const uploadResult = await cloudinary.uploader.upload(
            `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload/v1/profile-pictures/default-profile-picture.jpg`
        );

        console.log("uploadResult:", uploadResult);

        if (!uploadResult) return;

        // Optimize delivery by resizing and applying auto-format and auto-quality
        const optimizeUrl = cloudinary.url(uploadResult.public_id, {
            fetch_format: "auto",
            quality: "auto",
        });

        console.log("optimizeUrl:", optimizeUrl);

        // Transform the image: auto-crop to square aspect_ratio
        const autoCropUrl = cloudinary.url(uploadResult.public_id, {
            crop: "auto",
            gravity: "auto",
            width: 500,
            height: 500,
        });
        console.log("autoCropUrl:", autoCropUrl);
    }

    public userService = new userService();

    public getUsers = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const findAllUsersData: User[] =
                await this.userService.findAllUser();

            res.status(200).json({
                data: findAllUsersData,
                message: "findAll",
            });
        } catch (error) {
            next(error);
        }
    };

    public getUserById = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const userId: string = req.params.id;
            const findOneUserData: User = await this.userService.findUserById(
                userId
            );

            res.status(200).json(findOneUserData);
        } catch (error) {
            next(error);
        }
    };

    public getMe = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const userId: string = req.user.id;
            const findOneUserData: User = await this.userService.findUserById(
                userId
            );

            res.status(200).json(findOneUserData);
        } catch (error) {
            next(error);
        }
    };

    public getUserProfilePicture = async (
        req: RequestWithUser,
        res: Response
    ) => {
        try {
            const userId: string = req.params.id;

            const findUser = await this.userService.findUserById(userId);

            let profilePicturePath = "";
            if (
                !findUser.profilePicture ||
                findUser.profilePicture === "" ||
                findUser.profilePicture === "default-profile-picture.jpg"
            ) {
                profilePicturePath = path.join(
                    __dirname,
                    `../../uploads/default-profile-picture.jpg`
                );
            } else {
                profilePicturePath = path.join(
                    __dirname,
                    "../../uploads/",
                    findUser.profilePicture
                );
            }

            res.sendFile(profilePicturePath);
        } catch (error) {
            console.log(error);
        }
    };

    getFriendRequests = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {};

    getFriends = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {};

    public updateUser = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const userId: string = req.params.id;
            const userData: UpdateUserDto = req.body;

            const updateUserData: User = await this.userService.updateUser(
                userId,
                userData
            );

            res.status(200).json(updateUserData);
        } catch (error) {
            next(error);
        }
    };

    public uploadProfilePicture = async (
        req: RequestWithUser,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const userId: string = req.params.id;
            const profilePicture = req.file.path; // Cloudinary URL

            const updateUserData =
                await this.userService.updateUserProfilePicture(
                    userId,
                    profilePicture
                );
            res.status(200).json({ fileName: profilePicture });
        } catch (error) {
            next(error);
        }
    };
}

export default UsersController;
