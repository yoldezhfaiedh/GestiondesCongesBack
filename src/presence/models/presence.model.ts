import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { Document, Types } from "mongoose";
import { Solde } from "src/solde/Models/solde.model";
import { User, UserDocument } from "src/users/models/users.models";

export type PresenceDocument = Presence & Document;

@Schema()
export class Presence {
    // _id: Types.ObjectId; 
    // _id: ObjectId
   
    @Prop({required : true})
    NombrePresence: Number;
    @Prop({required : true})
    Mois: Date;
    @Prop({ required: false, default: false })
processed: boolean;

    @Prop( { type: Types.ObjectId, ref: 'User' } )
    User: User;
@Prop( { type: Types.ObjectId, ref: 'Solde' } )
Solde: Solde;
}

export const PresenceSchema = SchemaFactory.createForClass(Presence);
