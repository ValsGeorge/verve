import { IsEmail, IsOptional, IsString } from "class-validator";

export class CreateUserDto {
    @IsString()
    public id: string;

    @IsString()
    public username: string;

    @IsEmail()
    public email: string;

    @IsString()
    public password: string;

    @IsString()
    public confirmPassword: string;

    @IsString()
    public profilePicture: string;
}

export class LoginUserDto {
    @IsString()
    public username: string;

    @IsString()
    public password: string;
}

export class UpdateUserDto {
    @IsString()
    public id: string;

    @IsString()
    @IsOptional()
    public username: string;

    @IsEmail()
    @IsOptional()
    public email: string;

    @IsString()
    @IsOptional()
    public profilePicture: string;

    @IsString()
    @IsOptional()
    public currentPassword: string;

    @IsString()
    @IsOptional()
    public password: string;

    @IsString()
    @IsOptional()
    public confirmPassword: string;
}
