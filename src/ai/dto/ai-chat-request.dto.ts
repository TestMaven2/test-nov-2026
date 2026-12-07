import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class AiChatRequestDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  message: string;
}
