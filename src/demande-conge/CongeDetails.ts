import { TypeConge } from "src/type-conge/models/TypeConge.model";

export interface CongeDetails {
    NomDemande: string;
    Date_debut: Date;
    Date_fin: Date;
    statut: string;
    TypeConge: TypeConge;
    
}
