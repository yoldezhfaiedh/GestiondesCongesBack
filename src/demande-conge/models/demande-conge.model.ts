import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Document, Schema as MongooseSchema, Types } from 'mongoose';
import { TypeConge, TypeCongeDocument } from "src/type-conge/models/TypeConge.model";
import { User } from "src/users/models/users.models";

export type CongeDocument = Conge & Document;

@Schema()
export class Conge {
_id: Types.ObjectId
    @Prop({ required: true })
    NomDemande: string;
    @Prop({ required: false })
    Email: string;
    @Prop({ required: true })
    Date_debut: Date;

    @Prop({ required: true })
    Date_fin: Date;
    
    @Prop({ required: false , default:"En cours" })

    statut: string;
    @Prop({ required: true })
     NombreJours:number
    @Prop({ required: false })
    userEmail: string;

    @Prop({ required: false })
    justification: string;
    @Prop({ required: false })
    image: string;

    @Prop({ required: false, default: true })
    IsActive: boolean;

    @Prop({ required: false, default: false })
    IsDecisionValid: boolean;

    @Prop( { type: mongoose.Schema.Types.ObjectId, ref: 'TypeConge' })
    TypeConge: TypeConge;
    
    @Prop( { type: mongoose.Schema.Types.ObjectId, ref: 'User' } )
    User: User;
}

export const CongeSchema = SchemaFactory.createForClass(Conge);

