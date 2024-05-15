import { IsBoolean, IsNumber, IsString } from "class-validator";

export class CreateTimerDto {
    @IsNumber()
    public work_hours: number;

    @IsNumber()
    public work_minutes: number;

    @IsNumber()
    public work_seconds: number;

    @IsNumber()
    public break_hours: number;

    @IsNumber()
    public break_minutes: number;

    @IsNumber()
    public break_seconds: number;

    @IsBoolean()
    public auto_restart: boolean;
}

export class UpdateTimerDto {
    @IsString()
    public id: string;

    @IsNumber()
    public work_hours: number;

    @IsNumber()
    public work_minutes: number;

    @IsNumber()
    public work_seconds: number;

    @IsNumber()
    public break_hours: number;

    @IsNumber()
    public break_minutes: number;

    @IsNumber()
    public break_seconds: number;

    @IsString()
    public user: string;

    @IsBoolean()
    public auto_restart: boolean;
}
