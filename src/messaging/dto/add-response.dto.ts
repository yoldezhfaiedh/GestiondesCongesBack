// add-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class AddResponseDto {
  @IsNotEmpty()
  @ApiProperty()
  description: string;

  sender: string;
}

