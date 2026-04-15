import { IsNotEmpty, IsEmail, IsNumber, IsBoolean, IsDate } from 'class-validator';
import { User } from 'src/users/models/users.models';

export class PresenceDto {
  
    @IsNumber() @IsNotEmpty()
    NombrePresence: Number;
    @IsDate() @IsNotEmpty()
     Mois: Date
    @IsNotEmpty()
    User : User




}

