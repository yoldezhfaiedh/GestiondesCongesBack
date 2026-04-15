import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Document, Schema as MongooseSchema } from 'mongoose';
import { User } from "src/users/models/users.models";

export type DepartementDocument = Departement & Document;

@Schema()
export class Departement {
    @Prop({ required: true })
    NomDepartement: string;

    
    @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }] })
    Managers: User[];
    
}

export const DepartementSchema = SchemaFactory.createForClass(Departement);
export const DepartementModel = mongoose.model('Departement', DepartementSchema);
