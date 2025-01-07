import { IsString, IsNotEmpty } from "class-validator";

export class CreateMessageDto {
    @IsString()
    @IsNotEmpty()
    public content: string;

    @IsString()
    @IsNotEmpty()
    public boardId: string;
}

export class UpdateMessageDto {
    @IsString()
    @IsNotEmpty()
    public content: string;
}

export class CreateDirectMessageDto {
    @IsString()
    @IsNotEmpty()
    public content: string;

    @IsString()
    @IsNotEmpty()
    public senderId: string;

    @IsString()
    @IsNotEmpty()
    public receiverId: string;
}
