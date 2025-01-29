import { hash, compare } from "bcrypt";
import { sign, verify } from "jsonwebtoken";
import { REFRESH_SECRET_KEY, SECRET_KEY } from "@config";
import { CreateUserDto, LoginUserDto } from "@dtos/users.dto";
import { HttpException } from "@exceptions/HttpException";
import { DataStoredInToken, TokenData } from "@interfaces/auth.interface";
import { User } from "@interfaces/users.interface";
import userModel from "@models/users.model";
import { isEmpty } from "@utils/util";
import { v4 as uuidv4 } from "uuid";
import { COOKIE_DOMAIN } from "@config";
import TimerService from "./timers.service";
import refreshTokenModel from "@models/refreshToken.model";
import { createHash } from "crypto";
import crypto from "crypto";
import passwordResetModel from "@models/passwordReset.model";

class AuthService {
    public users = userModel;

    public async signup(userData: CreateUserDto): Promise<User> {
        try {
            // Validation checks
            if (isEmpty(userData)) {
                throw new HttpException(400, "userData is empty");
            }

            const findUserByUsername = await this.users.findOne({
                username: userData.username,
            });
            if (findUserByUsername) {
                throw new HttpException(
                    409,
                    `This username ${userData.username} already exists`
                );
            }

            const findUserByEmail = await this.users.findOne({
                email: userData.email,
            });
            if (findUserByEmail) {
                throw new HttpException(
                    409,
                    `This email ${userData.email} already exists`
                );
            }

            if (!userData.password || !userData.confirmPassword) {
                throw new HttpException(
                    400,
                    "Password and confirm password are required"
                );
            }

            if (userData.password !== userData.confirmPassword) {
                throw new HttpException(400, "Passwords do not match");
            }

            // If all validations pass, proceed with user creation
            const hashedPassword = await hash(userData.password, 10);
            const generatedUUID = uuidv4();

            const createUserData: User = await this.users.create({
                ...userData,
                id: generatedUUID,
                password: hashedPassword,
                profilePicture: `https://res.cloudinary.com/db8wjrkpd/image/upload/v1736419463/profile-pictures/default-profile-picture.jpg`,
            });

            // Create default timer settings
            const timerService = new TimerService();
            await timerService.createTimer(
                {
                    type: "personal",
                    workHours: 0,
                    workMinutes: 25,
                    workSeconds: 0,
                    breakHours: 0,
                    breakMinutes: 5,
                    breakSeconds: 0,
                    autoRestart: true,
                },
                createUserData.id
            );

            return createUserData;
        } catch (error) {
            // Re-throw HttpExceptions as-is
            if (error instanceof HttpException) {
                throw error;
            }
            // Convert unknown errors to HttpException
            throw new HttpException(500, "An error occurred during signup");
        }
    }

    public async login(
        userData: LoginUserDto
    ): Promise<{ cookie: string; refreshCookie: string; findUser: User }> {
        if (isEmpty(userData))
            throw new HttpException(400, "userData is empty");
        const findUser: User = await this.users.findOne({
            username: userData.username,
        });
        if (!findUser)
            throw new HttpException(
                409,
                `This username ${userData.username} was not found`
            );

        const isPasswordMatching: boolean = await compare(
            userData.password,
            findUser.password
        );

        if (!isPasswordMatching)
            throw new HttpException(409, "Password is not matching");

        const accessToken = this.createToken(findUser);
        const refreshToken = this.createRefreshToken(findUser);

        const cookie = this.createCookie(accessToken);
        const refreshCookie = this.createRefreshCookie(await refreshToken);

        const userWithoutPassword = {
            username: findUser.username,
            email: findUser.email,
            profilePicture: findUser.profilePicture,
            id: findUser.id,
            createdAt: findUser.createdAt,
            updatedAt: findUser.updatedAt,
            password: undefined,
        };

        return {
            cookie,
            refreshCookie: refreshCookie,
            findUser: userWithoutPassword,
        };
    }

    public async logout(userData: User): Promise<void> {
        if (isEmpty(userData))
            throw new HttpException(400, "userData is empty");

        // Find the user by username (or other identifier) without needing a password check.
        const findUser: User = await this.users.findOne({
            username: userData.username,
        });

        if (!findUser)
            throw new HttpException(
                409,
                `This username ${userData.username} was not found`
            );

        // Invalidate all refresh tokens for the user
        await refreshTokenModel.updateMany(
            { userId: findUser.id },
            { isValid: false }
        );

        // Optionally, you might want to delete the tokens from the database if you're not
        // planning to use them again, but be cautious with this approach if you may need
        // to audit tokens for security reasons.
        // await refreshTokenModel.deleteMany({ userId: findUser.id });
    }

    public createToken(user: User): TokenData {
        const dataStoredInToken: DataStoredInToken = { _id: user.id };
        const secretKey: string = SECRET_KEY;
        const expiresIn: number = 60 * 15; // 15 minutes

        return {
            expiresIn,
            token: sign(dataStoredInToken, secretKey, { expiresIn }),
        };
    }

    public createCookie(tokenData: TokenData): string {
        return `Authorization=${tokenData.token}; HttpOnly; Path=/; Max-Age=${tokenData.expiresIn}; Domain=${COOKIE_DOMAIN}; Secure; SameSite=None;`;
    }

    public createRefreshCookie(tokenData: TokenData): string {
        return `Auth=${tokenData.token}; HttpOnly; Path=/; Max-Age=${tokenData.expiresIn}; Domain=${COOKIE_DOMAIN}; Secure; SameSite=None;`;
    }

    // Add a model for Refresh Tokens if not already present

    public async createRefreshToken(user: User): Promise<TokenData> {
        const dataStoredInToken: DataStoredInToken = { _id: user.id };
        const secretKey: string = REFRESH_SECRET_KEY;
        const expiresIn: number = 60 * 60 * 24 * 7; // 7 days

        const token = sign(dataStoredInToken, secretKey, { expiresIn });

        // Store the refresh token in the database
        await refreshTokenModel.create({
            token,
            userId: user.id,
            isValid: true,
            expiresAt: new Date(Date.now() + expiresIn * 1000),
        });

        return { expiresIn, token };
    }

    public async verifyRefreshToken(
        refreshToken: string
    ): Promise<DataStoredInToken> {
        try {
            const verificationResponse = verify(
                refreshToken,
                REFRESH_SECRET_KEY
            ) as DataStoredInToken;
            const storedToken = await refreshTokenModel.findOne({
                token: refreshToken,
                isValid: true,
            });

            if (!storedToken) {
                throw new HttpException(
                    401,
                    "Refresh token is invalid or expired"
                );
            }

            return verificationResponse;
        } catch (error) {
            throw new HttpException(401, "Invalid refresh token");
        }
    }

    public async invalidateRefreshToken(
        refreshToken: string,
        userId: string
    ): Promise<void> {
        console.log("Invalidating refresh token");
        await refreshTokenModel.updateOne(
            { token: refreshToken, userId },
            { isValid: false }
        );
    }

    public async createPasswordResetToken(email: string): Promise<string> {
        console.log("createPasswordResetToken: ", email);
        const user = await this.users.findOne({ email });
        if (!user) {
            throw new HttpException(404, "No user found with this email");
        }

        // Generate a random reset token
        const resetToken = crypto.randomBytes(32).toString("hex");
        const hashedToken = createHash("sha256")
            .update(resetToken)
            .digest("hex");

        // Store token with user reference
        await passwordResetModel.create({
            userId: user._id,
            token: hashedToken,
            expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
        });

        console.log("Token created for user: ", user.username);
        return resetToken;
    }

    public async resetPassword(
        token: string,
        password: string,
        confirmPassword: string
    ): Promise<void> {
        if (password !== confirmPassword) {
            throw new HttpException(400, "Passwords do not match");
        }
        const hashedToken = createHash("sha256").update(token).digest("hex");

        const resetRecord = await passwordResetModel.findOne({
            token: hashedToken,
            expiresAt: { $gt: new Date() },
        });

        if (!resetRecord) {
            throw new HttpException(400, "Token is invalid or has expired");
        }

        const user = await this.users.findById(resetRecord.userId);

        if (!user) {
            throw new HttpException(404, "User not found");
        }

        const hashedPassword = await hash(password, 10);

        // Update password
        await this.users.findByIdAndUpdate(user._id, {
            password: hashedPassword,
        });

        // Delete the used token
        await passwordResetModel.deleteOne({ _id: resetRecord._id });
    }

    public async findUsernameByEmail(email: string): Promise<string> {
        const user = await this.users.findOne({ email });
        if (!user) {
            throw new HttpException(404, "No user found with this email");
        }
        return user.username;
    }
}
export default AuthService;
