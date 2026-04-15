import { IsNotEmpty, IsEmail, IsString, isString, IsNumber, IsBoolean } from 'class-validator';
import { Departement } from 'src/departement/models/Departement.model';

export class UserDto {
   
    Nom: string;
    @IsEmail() @IsNotEmpty()
    Email: string;
    @IsString() @IsNotEmpty()
    Prenom: string;
    @IsString() @IsNotEmpty()
    Role: string;
    @IsString() @IsNotEmpty()
    password: string;
    @IsBoolean() @IsNotEmpty()
    isActive: boolean;
    @IsBoolean() @IsNotEmpty()
    isVerified: boolean;
    @IsString() @IsNotEmpty()
    emailToken: string;
   /** @IsString() @IsNotEmpty()
    PhoneNumber: string; */
    @IsNotEmpty()@IsString()
    Departement : Departement




}

