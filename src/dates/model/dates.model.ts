import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Document, Schema as MongooseSchema, Types } from 'mongoose';
import { TypeConge, TypeCongeDocument } from "src/type-conge/models/TypeConge.model";
import { User } from "src/users/models/users.models";

export type DatesDocument = Dates & Document;

@Schema()
export class Dates {
  
    @Prop({ required: true })
    start: Date
    @Prop({ required: true })
    end:Date
    @Prop({ required: true })

    title:string
    @Prop( { type: mongoose.Schema.Types.ObjectId, ref: 'User' } )
    User: User;
}
export const DatesSchema = SchemaFactory.createForClass(Dates);

export interface Appointment extends mongoose.Document {
    start: Date;
    end: Date;
    title: string;
  }