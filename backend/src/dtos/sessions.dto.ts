import { IsDate, IsString, IsNumber } from "class-validator";

export class CreateSessionDto {
    @IsString()
    public session_start: string;

    @IsString()
    public session_end: string;

    @IsString()
    public session_type: string;

    @IsNumber()
    public session_hours: string;

    @IsNumber()
    public session_minutes: string;

    @IsNumber()
    public session_seconds: string;
}
