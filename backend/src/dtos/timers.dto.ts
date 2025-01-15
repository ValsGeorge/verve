import { IsBoolean, IsNumber, IsString, IsEnum } from "class-validator";

class BaseTimerDto {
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
}

export class CreatePersonalTimerDto extends BaseTimerDto {
    @IsEnum(["personal"])
    type: "personal";
}

export class CreateBoardTimerDto extends BaseTimerDto {
    @IsEnum(["board"])
    type: "board";

    @IsString()
    board: string;
}

export class UpdatePersonalTimerDto extends BaseTimerDto {
    @IsString()
    id: string;

    @IsString()
    user: string;

    @IsEnum(["personal"])
    type: "personal";
}

export class UpdateBoardTimerDto extends BaseTimerDto {
    @IsString()
    id: string;

    @IsEnum(["board"])
    type: "board";

    @IsString()
    user: string;

    @IsString()
    board: string;
}

export type CreateTimerDto = CreatePersonalTimerDto | CreateBoardTimerDto;
