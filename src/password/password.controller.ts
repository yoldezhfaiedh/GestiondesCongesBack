import { BadRequestException, Controller, NotFoundException, Post, Body, UseGuards } from '@nestjs/common';
import { PasswordService } from './password.service';
import { UsersService } from 'src/users/users.service';
import { User, UserDocument } from 'src/users/models/users.models';
import * as bcrypt from 'bcrypt';
import { SmsService } from 'src/sms/sms.service';
import { UserDto } from 'src/users/dto/users.dto';

@Controller('password')
export class PasswordController {

    constructor(private passwordService: PasswordService, private usersService: UsersService , private smsService :SmsService) {}

//   @UseGuards()
//     @Post('reset')
//     async reset(@Body('Email') Email: string, @Body('password') password: string, @Body('password_confirm') password_confirm: string) {

        
//         if (password !== password_confirm) {
//             throw new BadRequestException('Passwords do not match');
//         }

//         const passwordReset  =  this.usersService.findByEmail(Email );

//         if (!passwordReset) {
//             throw new NotFoundException('Password reset record not found');
//         }

//         const user = await this.usersService.findByEmail( Email );

//         if (!user) {
//             throw new NotFoundException('User not found');
//         }

//         const hashedPassword = await this.hashedPassword(password);
//         await this.usersService.Update1(user._id, {
//             password: hashedPassword,
//             Nom: user.Nom,
//             Email: user.Email, 
//             Role: user.Role 
            
//         });}
//         //otp
        

//     async hashedPassword(password: string): Promise<string> {
//         return bcrypt.hash(password, 12);
//     }
// }
// /**return {
//             message: 'Password reset successful'
//         };
//    */


}