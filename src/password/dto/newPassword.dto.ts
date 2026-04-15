import { IsNotEmpty, IsEmail, IsString, isString } from 'class-validator';

export class newPasswordDTO {
  
   @IsEmail() @IsNotEmpty()
    Email: string;
    
   @IsNotEmpty()
id: string;

 @IsNotEmpty()
token: string;



}