import { Body, Controller, NotFoundException, Post } from '@nestjs/common';
import { UserNumber } from 'src/users/dto/PhoneNumber.dto';
import { SmsService } from './sms.service';
import { UserDto } from 'src/users/dto/users.dto';
import { PhoneNumber } from 'twilio/lib/interfaces';
import { UsersService } from 'src/users/users.service';
/**if (foundPhone) {
    throw new NotFoundException('User not found');}*/


@Controller('sms')
export default class SmsController {
  constructor(private readonly smsservice: SmsService , private readonly usersService: UsersService ) {}

      
//   @Post('/SendOtp')
//   async sendOtp(@Body() data: { phone: string }): Promise<{ msg: string }> {
// //  const Phone = data.phone
// //  const foundPhone = await this.usersService.findBynum(Phone);
// //  if (!foundPhone) {
// //   throw new NotFoundException('User not found');
// // } else {
//     let prefix = '+216';
//     let phoneNumber = prefix.concat(data.phone);
//     return await this.smsService.sendOtp(phoneNumber);
//   }}


@Post('/SendOtp')
async sendOtp(@Body() data: { phone: string }): Promise<{ msg: string }> {
  let prefix = '+216';
  let phone = prefix.concat(data.phone);
 
  return await this.smsservice.sendOtp(phone);
}
@Post('/VerifyOtp')
  async verifyOtp(
    @Body() data: { phone: string; otp: string },
  ): Promise<{ msg: string }> {
    let prefix = '+216';
    let phone = prefix.concat(data.phone);
    return await this.smsservice.verifyOtp(phone, data.otp);
  }
}

/** 


 /** @UseInterceptors(ClassSerializerInterceptor)
  export default class SmsController {
    constructor(
      private readonly smsService: SmsService
    ) {}
   
    @Post('initiate-verification')
    async initiatePhoneNumberVerification(@Body() any) {
      if (request.user.isPhoneNumberConfirmed) {
        throw new BadRequestException('Phone number already confirmed');
      }
      await this.smsService.initiatePhoneNumberVerification(request.user.PhoneNumber);
    }
  
    @Post('check-verification-code')
    async checkVerificationCode(@Req() request: RequestWithUser, @Body() verificationData: CheckVerificationCodeDto) {
      if (request.user.isPhoneNumberConfirmed) {
        throw new BadRequestException('Phone number already confirmed');
      }
      await this.smsService.confirmPhoneNumber(request.user.id, request.user.phoneNumber, verificationData.code);
    }
    
  // ...}*/
