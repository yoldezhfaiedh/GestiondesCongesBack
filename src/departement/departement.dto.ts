import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export  default class DepartementDto {
  @IsNotEmpty()@IsString()
  NomDepartement: string;
  @IsNotEmpty()@IsEmail()
  Managers: string;
}