import { IsNotEmpty, IsString, IsDate, IsEmail } from 'class-validator';
import { TypeConge } from 'src/type-conge/models/TypeConge.model';

export class CongeDto {
    @IsString() @IsNotEmpty()
    NomDemande: string;
    @IsDate() @IsNotEmpty()
    Date_debut: Date;
    @IsString() @IsNotEmpty()
    Date_fin: Date;
    @IsString() @IsNotEmpty()
    statut: string;
     @IsNotEmpty() 
    User : any
     @IsNotEmpty() 
     TypeConge: TypeConge;
     @IsNotEmpty()
     NombreJours: number 
     @IsNotEmpty()
     image: string


}