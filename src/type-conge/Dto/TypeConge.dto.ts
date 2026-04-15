import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class TypeDto {
  @IsNotEmpty()@IsString()
  Nom: string;
}