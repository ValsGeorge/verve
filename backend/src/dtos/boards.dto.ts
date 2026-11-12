import { IsOptional, IsNotEmpty, IsString, IsArray, ArrayUnique, IsMongoId } from 'class-validator';

// Body of PUT /boards/update-order: all of the user's board ids, top to bottom.
export class UpdateBoardOrderDto {
  @IsArray()
  @ArrayUnique()
  @IsMongoId({ each: true })
  public boardIds: string[];
}

export class CreateBoardDto {
  @IsString()
  @IsNotEmpty()
  public name: string;

  @IsString()
  @IsOptional()
  public description: string;
}
