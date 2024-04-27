import { IsDate, IsOptional, IsString } from "class-validator";

export class CreateTaskDto {
    @IsString()
    public title: string;

    @IsString()
    @IsOptional()
    public description: string;

    @IsDate()
    @IsOptional()
    public due_date: Date;

    @IsString()
    public categoryID: string;
}
