import { IsNotEmpty, IsEmail, IsString, isString, IsBoolean } from 'class-validator';

export class ExistUserDto {
  id?: string
   @IsEmail() @IsNotEmpty()
    Email: string;
    
//    @IsEmail() @IsNotEmpty()
// password: string;

@IsNotEmpty() @IsString()
Role: string



}