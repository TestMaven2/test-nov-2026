import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class IngestDocumentDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  text: string;
}
