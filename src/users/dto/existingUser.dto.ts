import { IsNotEmpty, IsEmail, IsString, isString, IsBoolean } from 'class-validator';

export class ExistingUserDto {
   id?: string;
   @IsEmail() @IsNotEmpty()
    Email: string;
    
   @IsEmail() @IsNotEmpty()
password: string;
@IsBoolean() @IsNotEmpty()


isVerified: boolean
@IsNotEmpty()
emailToken: string


}