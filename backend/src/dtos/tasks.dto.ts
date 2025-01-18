import { IsDate, IsOptional, IsString, IsBoolean } from "class-validator";

export class CreateTaskDto {
    @IsString()
    public title: string;

    @IsString()
    @IsOptional()
    public description: string;

    @IsString()
    @IsOptional()
    public dueDate: string;

    @IsString()
    public categoryID: string;

    @IsBoolean()
    @IsOptional()
    public completed: boolean;

    @IsOptional()
    @IsString()
    public label?: string;

    @IsOptional()
    @IsString({ each: true })
    public labels?: string[];
}

export class UpdateTaskDto {
    @IsString()
    public id: string;

    @IsString()
    public title: string;

    @IsString()
    public description: string;

    @IsDate()
    public createdAt: Date;

    @IsDate()
    public updatedAt: Date;

    @IsDate()
    public dueDate: Date;

    @IsString()
    public category: string;

    @IsString()
    public order: string;

    @IsString()
    public user: string;

    @IsBoolean()
    public completed: boolean;

    @IsOptional()
    @IsString()
    public label?: string;

    @IsOptional()
    @IsString({ each: true })
    public labels?: string[];
}
