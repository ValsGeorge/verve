import { IsString, IsNotEmpty } from "class-validator";

export class CreateActivityDto {
    @IsString()
    @IsNotEmpty()
    public taskId: string;

    @IsString()
    @IsNotEmpty()
    public userId: string;
}
