import { IsString, IsOptional } from "class-validator";

export class CreateLabelDto {
    @IsString()
    public color: string;

    @IsString()
    @IsOptional()
    public name?: string;

    @IsString()
    @IsOptional()
    public user?: string;

    @IsString()
    @IsOptional()
    public board?: string;
}

export class UpdateLabelDto {
    @IsString()
    public id: string;

    @IsString()
    public color: string;

    @IsString()
    @IsOptional()
    public name?: string;

    @IsString()
    public user: string;
    @IsString()
    @IsOptional()
    public board?: string;
}
