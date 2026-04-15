// message-thread.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Types } from 'mongoose';
import { User } from '../users/models/users.models'
import { Seen } from './notification.schema';
import { Project } from './project.schema';

export type MessagingDocument = Messaging & Document;

@Schema({ timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } })
export class Messaging {
  _id: Types.ObjectId;

  @Prop()
  object: string;

  @Prop({type: mongoose.Schema.Types.ObjectId, ref: "Project"})
  project: Project

  @Prop({
    type: [
      {
        _id: false,
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        status: { type: String, enum: Seen, default: Seen.unseen },
      },
    ],
  })
  users: {
    user: User;
    status: Seen;
  }[];

  @Prop({
    type: [
      {
        _id: false,
        sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        description: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
  })
  messages: {
    sender: User;
    description: string;
    createdAt: Date;
  }[];
}

export const MessagingSchema = SchemaFactory.createForClass(Messaging);
