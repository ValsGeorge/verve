import { IsBoolean, IsNumber, IsString } from "class-validator";

export class CreateTimerDto {
    @IsNumber()
    public workHours: number;

    @IsNumber()
    public workMinutes: number;

    @IsNumber()
    public workSeconds: number;

    @IsNumber()
    public breakHours: number;

    @IsNumber()
    public breakMinutes: number;

    @IsNumber()
    public breakSeconds: number;

    @IsBoolean()
    public autoRestart: boolean;

    @IsString()
    public board: string;
}

export class UpdateTimerDto {
    @IsString()
    public id: string;

    @IsNumber()
    public workHours: number;

    @IsNumber()
    public workMinutes: number;

    @IsNumber()
    public workSeconds: number;

    @IsNumber()
    public breakHours: number;

    @IsNumber()
    public breakMinutes: number;

    @IsNumber()
    public breakSeconds: number;

    @IsString()
    public user: string;

    @IsBoolean()
    public autoRestart: boolean;

    @IsString()
    public board: string;
}
