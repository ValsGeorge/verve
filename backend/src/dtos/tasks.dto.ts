import { IsOptional, IsString, IsBoolean, IsArray, IsInt, IsMongoId, Min } from 'class-validator';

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
  @IsArray()
  @IsMongoId({ each: true })
  public labels?: string[];

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  public members?: string[];
}

// Body of PUT /tasks/:id: the only fields an edit can change. Moving a task
// goes through PUT /tasks/update-order. Every field is optional because the
// frontend doesn't always send all of them ("mark complete" sends no labels
// or members). Anything else in the body is rejected with 400.
export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  public title?: string;

  @IsOptional()
  @IsString()
  public description?: string;

  @IsOptional()
  @IsString()
  public dueDate?: string;

  @IsOptional()
  @IsBoolean()
  public completed?: boolean;

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  public labels?: string[];

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  public members?: string[];
}
