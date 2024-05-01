import { IsDate, IsOptional, IsString } from "class-validator";

export class CreateTaskDto {
    @IsString()
    public title: string;

    @IsString()
    @IsOptional()
    public description: string;

    @IsString()
    @IsOptional()
    public due_date: string;

    @IsString()
    public categoryID: string;
}

export class UpdateTaskDto {
    @IsString()
    public id: string;

    @IsString()
    public title: string;

    @IsString()
    public description: string;

    @IsDate()
    public created_at: Date;

    @IsDate()
    public updated_at: Date;

    @IsDate()
    public due_date: Date;

    @IsString()
    public category: string;

    @IsString()
    public order: string;

    @IsString()
    public user: string;
}
