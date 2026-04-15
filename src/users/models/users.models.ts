import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import mongoose, { Types } from "mongoose";
import { CongeDocument } from "src/demande-conge/models/demande-conge.model";
import { DepartementDocument } from "src/departement/models/Departement.model";

export type UserDocument = User & Document;


@Schema()
export class User {
    _id: Types.ObjectId


    @Prop({required : true})
    Nom:string;
    @Prop({required : true})
    Prenom:string;

    @Prop({required : true})
    Role:string;
    
    @Prop({required : true})
    password:string;
    
    @Prop({required : true})
    Email:string;
       
    @Prop({ required: false, default: true })
  isActive: boolean;

  @Prop({ required: false, default: false })
  isVerified: boolean;
  @Prop({ required: false })
  resetToken: string;
  
  @Prop({ required: false , default:0 })
  image: string;

  @Prop({ required: false })
  emailToken: string;
  @Prop({ required: false })
  timestamp: Date

  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'Departement' })
  Departement: DepartementDocument;


  /**   @Prop({required : true})
    PhoneNumber:string;
    */

    // @Prop({ type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Conge' }] })
    // Conge: CongeDocument[];

    

}


    export const UserSchema = SchemaFactory.createForClass(User);


