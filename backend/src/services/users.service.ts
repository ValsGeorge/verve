import { compare, hash } from "bcrypt";
import { CreateUserDto, UpdateUserDto } from "@dtos/users.dto";
import { HttpException } from "@exceptions/HttpException";
import { User } from "@interfaces/users.interface";
import userModel from "@models/users.model";
import { isEmpty } from "@utils/util";
import { Types } from "mongoose";

class UserService {
    public users = userModel;

    public async findAllUser(): Promise<User[]> {
        const users: User[] = await this.users.find();
        return users;
    }

    public async findUserById(userId: string): Promise<User> {
        if (isEmpty(userId)) throw new HttpException(400, "UserId is empty");
        const findUser: User = await this.users
            .findOne({
                _id: new Types.ObjectId(userId),
            })
            .select("-password");
        if (!findUser) throw new HttpException(409, "User doesn't exist");
        return findUser;
    }

    public async updateUser(
        userId: string,
        userData: UpdateUserDto
    ): Promise<User> {
        try {
            if (isEmpty(userData)) {
                throw new HttpException(400, "userData is empty");
            }

            if (userData.email) {
                const findUser: User = await this.users.findOne({
                    email: userData.email,
                });
                if (findUser && findUser.id != userId) {
                    throw new HttpException(
                        409,
                        `This email ${userData.email} already exists`
                    );
                }
            }

            if (userData.username) {
                const findUser: User = await this.users.findOne({
                    username: userData.username,
                });
                if (findUser && findUser.id != userId) {
                    throw new HttpException(
                        409,
                        `This username ${userData.username} already exists`
                    );
                }
            }

            if (
                userData.currentPassword &&
                userData.password &&
                userData.confirmPassword
            ) {
                const existingUser: User = await this.users.findOne({
                    _id: userId,
                });
                const isMatch = await compare(
                    userData.currentPassword,
                    existingUser.password
                );
                if (!isMatch) {
                    throw new HttpException(400, "Old password is incorrect");
                }

                if (userData.password !== userData.confirmPassword) {
                    throw new HttpException(
                        400,
                        "New password and confirm new password do not match"
                    );
                }

                const hashedPassword = await hash(userData.password, 10);
                userData.password = hashedPassword;
            } else {
                delete userData.password;
            }

            const updateUserById: User = await this.users.findOne({
                _id: userId,
            });
            if (!updateUserById) {
                throw new HttpException(409, "User doesn't exist");
            }

            await this.users.updateOne({ _id: userId }, { $set: userData });

            const updatedUser: User = await this.users
                .findOne({
                    _id: userId,
                })
                .select("-password");

            return updatedUser;
        } catch (error) {
            if (error instanceof HttpException) {
                throw error;
            }
            throw new HttpException(
                500,
                "An error occurred while updating user"
            );
        }
    }

    public async updateUserProfilePicture(
        userId: string,
        profilePicture: string
    ): Promise<User> {
        if (isEmpty(userId)) throw new HttpException(400, "UserId is empty");

        const updateUserById: User = await this.users.findOne({
            _id: userId,
        });
        if (!updateUserById) throw new HttpException(409, "User doesn't exist");

        updateUserById.profilePicture = profilePicture;

        await this.users.updateOne({ _id: userId }, { $set: updateUserById });

        return updateUserById;
    }
}

export default UserService;
