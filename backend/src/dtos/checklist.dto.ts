import { IsString, IsBoolean, IsOptional } from "class-validator";

export class CreateChecklistDto {
    @IsString()
    public name: string;

    @IsBoolean()
    public completed?: boolean;

    @IsString()
    public task: string;
}

export class UpdateChecklistDto {
    @IsString()
    @IsOptional()
    public name?: string;

    @IsBoolean()
    @IsOptional()
    public completed?: boolean;
}
