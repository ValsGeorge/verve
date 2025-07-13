import { NextFunction, Request, Response } from 'express';
import { CreateUserDto } from '@dtos/users.dto';
import { RequestWithUser } from '../types/express';
import { User } from '@interfaces/users.interface';
import AuthService from '@services/auth.service';
import UserService from '@/services/users.service';
import { sendEmail } from '@utils/email';
import { createHash } from 'crypto';
import { HttpException } from '@exceptions/HttpException';
import passwordResetModel from '@/models/passwordReset.model';

class AuthController {
  public authService = new AuthService();
  public userService = new UserService();

  public signUp = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userData: CreateUserDto = req.body;
      const signUpUserData: User = await this.authService.signup(userData);

      res.status(201).json(signUpUserData);
    } catch (error) {
      next(error);
    }
  };

  public logIn = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userData: CreateUserDto = req.body;

      // Detect platform before creating tokens
      const userAgent = req.headers['user-agent'] || '';
      const isReactNative =
        userAgent.includes('Expo') ||
        req.headers['x-platform'] === 'react-native';

      const { cookie, refreshCookie, findUser } = await this.authService.login(
        userData,
        isReactNative
      );

      // Set the access and refresh tokens as cookies in the response header
      res.setHeader('Set-Cookie', [refreshCookie]);

      const responseData: any = {
        cookie,
        user: findUser,
      };

      // Only add refresh token to response body for React Native
      if (isReactNative) {
        const refreshTokenMatch = refreshCookie.match(/Auth=([^;]+)/);
        responseData.refreshToken = refreshTokenMatch
          ? refreshTokenMatch[1]
          : null;
      }

      res.status(200).json(responseData);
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

      res.setHeader('Set-Cookie', [
        'Auth=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0',
      ]);
      res.status(200).json({ message: 'Logged out' });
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
      // Prioritize cookies for web browsers (more secure)
      // Use request body as fallback for React Native
      const userAgent = req.headers['user-agent'] || '';
      const isReactNative =
        userAgent.includes('Expo') ||
        req.headers['x-platform'] === 'react-native';

      let refreshToken;
      if (isReactNative) {
        // For React Native, prefer request body but fallback to cookies
        refreshToken = req.body.refreshToken || req.cookies['Auth'];
      } else {
        // For web browsers, prefer cookies but fallback to request body
        refreshToken = req.cookies['Auth'] || req.body.refreshToken;
      }

      if (!refreshToken) {
        return res.status(401).json({ message: 'Refresh token is required' });
      }

      const authService = new AuthService();
      const tokenData = await authService.verifyRefreshToken(refreshToken);

      const findUser: User = await this.userService.findUserById(tokenData._id);

      // Invalidate the old refresh token for security
      await authService.invalidateRefreshToken(refreshToken, findUser.id);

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

      // Generate new refresh token with platform-specific expiration
      const newRefreshToken = await authService.createRefreshToken(
        findUser,
        isReactNative
      );
      const newRefreshCookie = authService.createRefreshCookie(newRefreshToken);

      // Set the new refresh token as cookie
      res.setHeader('Set-Cookie', [newRefreshCookie]);

      const responseData: any = {
        accessToken: newAccessToken.token,
        user: userResponse,
      };

      // Include refresh token in response body for React Native
      if (isReactNative) {
        responseData.refreshToken = newRefreshToken.token;
      }

      res.status(200).json(responseData);
    } catch (error) {
      next(error);
    }
  };

  public forgotPassword = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { email } = req.body;
      const resetToken = await this.authService.createPasswordResetToken(email);
      const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

      const message = `Forgot your password? Click here to reset: ${resetUrl}`;

      await sendEmail({
        email,
        subject: 'Password Reset Request',
        message,
      });

      res.status(200).json({ message: 'Reset link sent to email' });
    } catch (error) {
      next(error);
    }
  };

  public resetPassword = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      console.log('resetPassword');
      const { token } = req.params;
      const { password, confirmPassword } = req.body;

      await this.authService.resetPassword(token, password, confirmPassword);

      res.status(200).json({ message: 'Password successfully reset' });
    } catch (error) {
      next(error);
    }
  };

  public forgotUsername = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { email } = req.body;
      const username = await this.authService.findUsernameByEmail(email);

      const message = `Your username is: ${username}`;

      await sendEmail({
        email,
        subject: 'Username Recovery',
        message,
      });

      res.status(200).json({ message: 'Username sent to email' });
    } catch (error) {
      next(error);
    }
  };

  public validateResetToken = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { token } = req.params;
      const hashedToken = createHash('sha256').update(token).digest('hex');

      const resetRecord = await passwordResetModel.findOne({
        token: hashedToken,
        expiresAt: { $gt: new Date() },
      });

      if (!resetRecord) {
        throw new HttpException(400, 'Token is invalid or has expired');
      }

      res.status(200).json({ valid: true });
    } catch (error) {
      next(error);
    }
  };
}

export default AuthController;
