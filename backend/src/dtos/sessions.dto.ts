import { IsDate, IsString, IsNumber } from "class-validator";

export class CreateSessionDto {
    @IsString()
    public sessionStart: string;

    @IsString()
    public sessionEnd: string;

    @IsString()
    public sessionType: string;

    @IsNumber()
    public sessionHours: string;

    @IsNumber()
    public sessionMinutes: string;

    @IsNumber()
    public sessionSeconds: string;
}
