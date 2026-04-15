// create-messaging.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsString,
  IsArray,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';
import { Seen } from '../notification.schema';
import { User } from 'src/users/models/users.models';

class UserDto {
  @IsNotEmpty()
  @ApiProperty()
  user: string;

  @IsNotEmpty()
  status: string;
}

class messageDto {
  @IsNotEmpty()
  @ApiProperty()
  sender: string;

  @IsNotEmpty()
  @ApiProperty()
  description: Seen;
}
export class CreateMessagingDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  object: string;

  @IsArray()
  @IsNotEmpty()
  @ApiProperty()
  @Type(() => UserDto)
  users: UserDto[];

  @IsArray()
  @IsNotEmpty()
  @ApiProperty()
  @Type(() => messageDto)
  messages: messageDto[];
}
