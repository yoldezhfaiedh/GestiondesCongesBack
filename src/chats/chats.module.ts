import { Module } from '@nestjs/common';
import { ChatsService } from './chats.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ChatGateway } from './chat.gateway';
import { Message, MessageSchema } from './models/Chat.model';
import { AuthModule } from 'src/auth/auth.module';
import { AuthService } from 'src/auth/auth.service';
import { UsersService } from 'src/users/users.service';
import { JwtService } from '@nestjs/jwt';
import { DepartementService } from 'src/departement/departement.service';
import { UsersModule } from 'src/users/users.module';
import { chatController } from './chats.controller';

@Module({
  imports: [MongooseModule.forFeature([
    { name: Message.name, schema: MessageSchema }
  ]), UsersModule ,AuthModule],
  controllers: [chatController],
  providers: [ChatsService, ChatGateway , AuthService,JwtService]
})
export class ChatsModule {}