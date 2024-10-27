import { IsString, IsNotEmpty, isObject } from "class-validator";

export class CreateBoardDto {
    @IsString()
    @IsNotEmpty()
    public name: string;

    @IsString()
    public description: string;
}
