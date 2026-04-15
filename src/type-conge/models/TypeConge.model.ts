import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose from "mongoose";
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Conge } from "src/demande-conge/models/demande-conge.model";

export type TypeCongeDocument = TypeConge & Document;


@Schema()
export class TypeConge {

    @Prop({required : true})
    Nom:string;


}

    export const TypeSchema = SchemaFactory.createForClass(TypeConge);
    export const TypeModel = mongoose.model('TypeConge', TypeSchema);