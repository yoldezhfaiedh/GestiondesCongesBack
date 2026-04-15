import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose from "mongoose";
import { Document, Types } from "mongoose";

import { Presence, PresenceDocument } from "src/presence/models/presence.model";
import { User, UserDocument } from "src/users/models/users.models";
import {UserDto} from'src/users/dto/users.dto';

export type SoldeDocument = Solde & Document;


@Schema()
export class Solde {

    @Prop({required : true})
    Solde:Number;
    @Prop({required : true})
    Annee:Date;
   
    // @Prop({required : false})
    // mois:Number;

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Presence' })
 Presence: Presence;
 
@Prop( { type: Types.ObjectId, ref: 'User' } )
    User: User;
}
export const SoldeSchema = SchemaFactory.createForClass(Solde);
