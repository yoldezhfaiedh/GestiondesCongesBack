import { IsNotEmpty, IsEmail, IsNumber, IsBoolean, IsDate } from 'class-validator';
import { Presence } from 'src/presence/models/presence.model';
import { User } from 'src/users/models/users.models';
import {UserDto} from'src/users/dto/users.dto';

export class SoldeDto {
  
    @IsNumber() @IsNotEmpty()
    Solde: Number;
    @IsDate() @IsNotEmpty()
     Annee: Date;
     @IsNotEmpty()
     Presence : Presence
    @IsNotEmpty()
    User : User




}

