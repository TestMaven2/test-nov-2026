import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsString } from 'class-validator';
import { Transform, TransformFnParams } from 'class-transformer';

export class IngestDocumentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  insuranceType: string;

  // { "departments": [ "insurance", "claims" ] }
  // { "departments": "insurance" }
  @ApiProperty()
  @Transform(({ value }: TransformFnParams): string[] =>
    Array.isArray(value) ? value : [value],
  )
  @IsArray()
  @IsNotEmpty()
  departments: string[];

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  language: string;
}
