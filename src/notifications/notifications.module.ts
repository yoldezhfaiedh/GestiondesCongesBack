import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { NotificationSchema } from './notification.model/notifications.model';
import { NotificationsService } from './notifications.service';
import { AuthService } from 'src/auth/auth.service';
import { JwtService } from '@nestjs/jwt';
import { NotificationController } from './notifications.controller';
import { UsersService } from 'src/users/users.service';
import { AuthModule } from 'src/auth/auth.module';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Notification', schema: NotificationSchema }]), UsersModule
  ],
  providers: [NotificationsService  , AuthService , JwtService],
  controllers: [NotificationController], 

  exports: [NotificationsService],
})
export class NotificationsModule {}
