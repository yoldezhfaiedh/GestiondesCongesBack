import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TwilioService } from 'nestjs-twilio';
import { UserNumber } from 'src/users/dto/PhoneNumber.dto';
import { Twilio } from 'twilio';

@Injectable()
export class SmsService {
  private twilioClient: Twilio;
  private readonly twilioService: TwilioService;

  constructor() {
    const accountSid = '';
    const authToken = '';
    const serviceSid ='';

    const client = require('twilio')(accountSid, authToken);

    this.twilioClient = new Twilio(accountSid, authToken);
        console.log('serviceSid')

  }


      async sendOtp(phoneNumber: string) {
        const serviceSid ='VA9fdf20469744a317e957157d6bb5f597';

    let msg = '';
    await this.twilioClient.verify.v2
      .services(serviceSid)
      .verifications.create({ to: phoneNumber, channel: 'sms' })
      .then((verification) => (msg = verification.status));
    return { msg: msg };
  }

  async verifyOtp(phoneNumber: string, code: string) {
    const serviceSid ='VA9fdf20469744a317e957157d6bb5f597';

    let msg = '';
    await this.twilioClient.verify.v2
      .services(serviceSid)
      .verificationChecks.create({ to: phoneNumber, code: code })
      .then((verification) => (msg = verification.status));
      if (msg =='approved')
    return {msg:"verifié"  }
  else  return {msg:"le code n'est pas verifié"  } ;
  }

;}