import { Module } from '@nestjs/common';
import { PasswordController } from './password.controller';
import { PasswordService } from './password.service';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from 'src/users/users.module';
import { MailController } from 'src/mail/mail.controller';
import { NodeMailerService } from 'src/mail/mail.service';
import { UsersService } from 'src/users/users.service';
import { User, UserSchema } from 'src/users/models/users.models';
import { SmsService } from 'src/sms/sms.service';
import { smsModule } from 'src/sms/sms.module';

@Module({
  imports:  [UsersModule, smsModule],
  controllers: [PasswordController,MailController],
  providers: [PasswordService, NodeMailerService, SmsService]
})
export class PasswordModule {}
