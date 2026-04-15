

import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { required } from "joi";
import mongoose, { Document, Schema as MongooseSchema, Types } from 'mongoose';
import { User } from "src/users/models/users.models";

export type NotificationDocument = Notification & Document;

@Schema()
export class Notification {
   
@Prop( { type: Types.ObjectId, ref: 'User' } )
sender: User;
@Prop( { type: Types.ObjectId, ref: 'User' } )
receiver: User;

    @Prop({ required: true })
    TypeNotif: string;

    @Prop({ required: true })
    contenu: string;
 

}


export const NotificationSchema = SchemaFactory.createForClass(Notification);
export const NotificationModel = mongoose.model('Notification', NotificationSchema);
