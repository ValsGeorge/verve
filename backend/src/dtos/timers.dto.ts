import { IsNumber } from "class-validator";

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
}
