import { IsString, IsNotEmpty } from "class-validator";

export class CreateBoardDto {
    @IsString()
    @IsNotEmpty()
    public name: string;

    @IsString()
    public description: string;
}
