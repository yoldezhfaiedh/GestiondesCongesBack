import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { JwtService } from '@nestjs/jwt';
import { AuthhGuard } from 'src/auth/guards/auth.guard';
import { AuthService } from 'src/auth/auth.service';
import { UsersModule } from 'src/users/users.module';
import SmsController from './sms.controller';
import { SmsService } from './sms.service';
import { Sms } from 'twilio/lib/twiml/VoiceResponse';
import { TwilioModule } from 'nestjs-twilio';

@Module({




  imports: [ UsersModule, TwilioModule.forRoot({
      accountSid: '',
      authToken: ''
  })],
  controllers: [SmsController],
  providers: [SmsService],
  exports:[SmsService ]

})
export class smsModule {}
