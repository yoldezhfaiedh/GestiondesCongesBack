import { Module } from '@nestjs/common';
import { MessagingService } from './messaging.service';
import { MessagingController } from './messaging.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Messaging, MessagingSchema } from './messaging.schema';
import { UsersModule } from 'src/users/users.module';
import { NotificationsModule } from 'src/notifications/notifications.module';
import { MailModule } from 'src/mail/mail.module';
import { JwtService } from '@nestjs/jwt';
import { AuthMiddleware } from 'src/auth/guards/user.guard';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Messaging.name, schema: MessagingSchema },
    ]),
    UsersModule,
    NotificationsModule,
    MailModule
  ],
  controllers: [MessagingController],
  providers: [MessagingService, JwtService , AuthMiddleware],
})
export class MessagingModule {}
