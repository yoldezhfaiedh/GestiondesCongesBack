import { IsNotEmpty, IsEmail, IsString, isString, IsNumber } from 'class-validator';

export class UserNumber {
  
    @IsString() @IsNotEmpty()
    PhoneNumber: string;




}