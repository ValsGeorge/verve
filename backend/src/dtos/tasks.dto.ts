import { IsDate, IsOptional, IsString, IsBoolean, IsArray, IsInt, IsMongoId, Min } from 'class-validator';
import { Labels } from '../interfaces/labels.interface';

// Body of PUT /tasks/update-order.
export class UpdateTaskOrderDto {
  @IsMongoId()
  public taskId: string;

  // New position in the target column. Too large is clamped to the end.
  @IsInt()
  @Min(0)
  public order: number;

  @IsMongoId()
  public targetCategory: string;

  // The frontend sends these two, so they must be allowed (the validation
  // middleware rejects unknown fields). The server does not use them: the
  // task's current column is read from the database, because the client's
  // copy can be stale.
  @IsOptional()
  @IsMongoId()
  public sourceCategory?: string;

  @IsOptional()
  @IsMongoId()
  public boardId?: string;
}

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
  @IsArray()
  public labels?: Labels[];

  @IsOptional()
  @IsArray()
  public members?: string[];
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
  @IsArray()
  public labels?: Labels[];

  @IsOptional()
  @IsArray()
  public members?: string[];
}
