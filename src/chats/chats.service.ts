import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { AuthService } from 'src/auth/auth.service';
import { Message, MessageDocument } from './models/Chat.model';
import { Model } from 'mongoose';

@Injectable()
export class ChatsService {
    constructor(private authService: AuthService, @InjectModel(Message.name) private messageModel: Model<MessageDocument>) {}

    async getUserFromSocket(socket: Socket) {
        let auth_token = socket.handshake.headers.authorization;
        // get the token itself without "Bearer"
        auth_token = auth_token.split(' ')[1];

        const user = this.authService.getUserFromAuthenticationToken(
            auth_token
        );

        if (!user) {
            throw new WsException('Invalid credentials.');
        }
        return user;
    }
    async createMessage(message: MessageDocument, userId: string) {
        const newMessage = new this.messageModel({...message, userId});
        await newMessage.save(); // Corrected
        return newMessage;
    }
    async getAllMessages() {
       return this.messageModel.find().populate('user')
    }
}