import { ObjectId, Schema } from "mongoose";

export interface UserDetails {
  id?: string; 
    Nom:string;
  Role: string;
 Email: string;
 Prenom:string;
 isActive: boolean;
 isVerified: boolean;
 emailToken: string;
/* PhoneNumber: string;  */




  }