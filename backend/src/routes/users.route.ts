import { Router } from 'express';
import UsersController from '@controllers/users.controller';
import { CreateUserDto, UpdateUserDto } from '@dtos/users.dto';
import { Routes } from '@interfaces/routes.interface';
import validationMiddleware from '@middlewares/validation.middleware';
import authMiddleware from '@/middlewares/auth.middleware';
import multer from 'multer';
import path from 'path';
class UsersRoute implements Routes {
  public path = '/user';
  public router = Router();
  public usersController = new UsersController();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get(`${this.path}`, authMiddleware, this.usersController.getUsers);
    this.router.get(`${this.path}/uploads/:id`, this.usersController.getUserProfilePicture);
    this.router.get(`${this.path}/friend-requests`, authMiddleware, this.usersController.getFriendRequests);

    this.router.get(`${this.path}/friends`, authMiddleware, this.usersController.getFriends);

    this.router.get(`${this.path}/me`, authMiddleware, this.usersController.getMe);
    this.router.put(
      `${this.path}/me`,
      authMiddleware,
      validationMiddleware(UpdateUserDto, 'body', true),
      this.usersController.updateUser,
    );
    this.router.post(
      `${this.path}/me/profile-picture`,
      authMiddleware,
      this.usersController.upload.single('profilePicture'),
      this.usersController.uploadProfilePicture,
    );

    this.router.get(`${this.path}/:id`, authMiddleware, this.usersController.getUserById);
  }
}

export default UsersRoute;
