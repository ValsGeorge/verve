import { compare, hash } from 'bcrypt';
import { CreateUserDto, UpdateUserDto } from '@dtos/users.dto';
import { HttpException } from '@exceptions/HttpException';
import { User } from '@interfaces/users.interface';
import userModel from '@models/users.model';
import { isEmpty } from '@utils/util';
import { Types } from 'mongoose';

class UserService {
  public users = userModel;

  public async findAllUser(): Promise<User[]> {
    const users: User[] = await this.users.find();
    return users;
  }

  public async findUserById(userId: string): Promise<User> {
    if (isEmpty(userId)) throw new HttpException(400, 'UserId is empty');
    const findUser: User = await this.users
      .findOne({
        _id: new Types.ObjectId(userId),
      })
      .select('-password');
    if (!findUser) throw new HttpException(409, "User doesn't exist");
    return findUser;
  }

  public async updateUser(userId: string, userData: UpdateUserDto): Promise<User> {
    try {
      if (isEmpty(userData)) {
        throw new HttpException(400, 'userData is empty');
      }

      if (userData.email) {
        const findUser: User = await this.users.findOne({
          email: userData.email,
        });
        if (findUser && findUser.id != userId) {
          throw new HttpException(409, `This email ${userData.email} already exists`);
        }
      }

      if (userData.username) {
        const findUser: User = await this.users.findOne({
          username: userData.username,
        });
        if (findUser && findUser.id != userId) {
          throw new HttpException(409, `This username ${userData.username} already exists`);
        }
      }

      // Only these fields can change here. The picture has its own upload route.
      const changes: Partial<Pick<User, 'username' | 'email' | 'password'>> = {};
      if (userData.username) changes.username = userData.username;
      if (userData.email) changes.email = userData.email;

      // A password change needs all three fields. If only some are sent,
      // reject it: silently skipping it would tell the user it worked.
      const { currentPassword, password, confirmPassword } = userData;
      if (currentPassword || password || confirmPassword) {
        if (!currentPassword || !password || !confirmPassword) {
          throw new HttpException(
            400,
            'To change your password, send your current password, the new password and the confirmation',
          );
        }

        const existingUser: User = await this.users.findOne({ _id: userId }).select('+password');
        if (!existingUser) {
          throw new HttpException(409, "User doesn't exist");
        }

        const isMatch = await compare(currentPassword, existingUser.password);
        if (!isMatch) {
          throw new HttpException(400, 'Old password is incorrect');
        }

        if (password !== confirmPassword) {
          throw new HttpException(400, 'New password and confirm new password do not match');
        }

        changes.password = await hash(password, 10);
      }

      if (isEmpty(changes)) {
        throw new HttpException(400, 'Nothing to update');
      }

      const result = await this.users.updateOne({ _id: userId }, { $set: changes });
      if (result.matchedCount === 0) {
        throw new HttpException(409, "User doesn't exist");
      }

      const updatedUser: User = await this.users
        .findOne({
          _id: userId,
        })
        .select('-password');

      return updatedUser;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(500, 'An error occurred while updating user');
    }
  }

  public async updateUserProfilePicture(userId: string, profilePicture: string): Promise<User> {
    if (isEmpty(userId)) throw new HttpException(400, 'UserId is empty');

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
