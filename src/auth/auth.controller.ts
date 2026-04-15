import { Body, Controller , HttpException,Headers, HttpStatus, Post, UseGuards,HttpCode, Get, Param, Query, NotFoundException, Request, BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { register } from 'module';
import { UserDto } from 'src/users/dto/users.dto';
import { UserDetails } from 'src/users/UserDetails';
import { ExistingUserDto } from 'src/users/dto/existingUser.dto';
import { LocalAuthGuard } from './local-auth.guard';
import { LocalStrategy } from './local.strategy';
import { MailController } from 'src/mail/mail.controller';
import { NodeMailerService } from 'src/mail/mail.service';
import { UsersService } from 'src/users/users.service';
import { url } from 'inspector';
import * as bcrypt from 'bcrypt';
import { SmsService } from 'src/sms/sms.service';
import { ExistUserDto } from 'src/users/dto/exisituser.dto';
import { JwtService } from '@nestjs/jwt';
import { AuthMiddleware } from './guards/user.guard';


@Controller('auth')
export class AuthController {
constructor(private authService : AuthService,private NodeMailerService: NodeMailerService,private UserService: UsersService, private smsService :SmsService,  
     private jwtService: JwtService,
  ) {
}

@Post('register')
async register(@Body() user: UserDto, ): Promise<UserDto> {

  const  existingUser= await this.UserService.findByEmail(user.Email)
  if (!existingUser) {
    const newUser = await this.authService.register(user);
    return newUser;
  } 
  else {
    throw new HttpException('An account with that email already exists!', HttpStatus.CONFLICT);
  }
}

@Get('confirm-account')
async confirmAccount(@Query('token') token: string): Promise<string> {
  try {
    const payload = this.jwtService.verify(token);
    //token decrypté , payload extrait
    const { Email } = payload;
    await this.UserService.confirmUserAccount(Email);
    return 'Your account has been successfully confirmed.';
  } catch (error) {
    throw new HttpException('Invalid or expired token', HttpStatus.BAD_REQUEST);
  }
}
// @Post('email/verify')
// public async verifyEmail(@Body() body: { token: string, Email: string }): Promise<boolean> {
//     const { token, Email } = body;

//     const isEmailVerified = await this.UserService.verifyEmail(token, Email);
//         return (isEmailVerified);
    
// }

 
  @Post('login')
  @HttpCode(200)
  login(@Body() User: ExistingUserDto): Promise<{ user: ExistUserDto, token: string } > {
    return this.authService.login(User);
  }
  


  
  @Get('Profile')
  @UseGuards(AuthMiddleware)
  getProfile(@Request() req) {
    return req.user;
  } 

  @Get('user-role')
  async getUserRole(@Headers('authorization') authHeader: string): Promise<{ Role: string }> {
    try {
      if (!authHeader || typeof authHeader !== 'string') {
        throw new HttpException('Invalid Authorization header', HttpStatus.UNAUTHORIZED);
      }

      const token = authHeader.replace('Bearer ', '');

      const userRole = await this.authService.decodeUserRoleFromToken(token);

      if (userRole) {
        return { Role: userRole };
      } else {
        throw new HttpException('Invalid token or unable to decode role', HttpStatus.UNAUTHORIZED);
      }
    } catch (error) {
      console.error('Error fetching user role:', error);
      throw new HttpException('Error fetching user role', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }


  
  @Get('user-Prenom')
  async getUserprenom(@Headers('authorization') authHeader: string): Promise<{ Prenom: string }> {
    try {
      if (!authHeader || typeof authHeader !== 'string') {
        throw new HttpException('Invalid Authorization header', HttpStatus.UNAUTHORIZED);
      }

      const token = authHeader.replace('Bearer ', ''); //suppression

      const userPrenom = await this.authService.decodeUserPrenomFromToken(token);

      if (userPrenom) {
        return { Prenom: userPrenom };
      } else {
        throw new HttpException('Invalid token or unable to decode prenom', HttpStatus.UNAUTHORIZED);
      }
    } catch (error) {
      console.error('Error fetching user Prenom:', error);
      throw new HttpException('Error fetching user Prenom', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

//reset password :
@HttpCode(200)
@Post('reset-request')
async resetRequest(@Body('Email') Email: string) {
    const user = await this.UserService.findByEmail(Email);
    if (!user) {
        throw new NotFoundException('User not found');
    }

    const resetToken = await this.UserService.generateResetToken(user._id.toString());
    const resetLink = `${resetToken}`;
    
    await this.authService.sendResetEmail(Email, resetLink);
}

@Post('reset-password')
@HttpCode(200)

async resetPassword(
    @Query('token') token: string,
    @Body('password') password: string,
    @Body('passwordConfirm') passwordConfirm: string
) {
    if (password !== passwordConfirm) {
        throw new BadRequestException('Passwords do not match');
    }

    const userid = await this.validateResetToken(token);
    if (!userid) {
        throw new BadRequestException('Invalid or expired token');
    }

    const hashedPassword = await this.hashedPassword(password);
    await this.UserService.updatePassword(userid, hashedPassword);
}

private async generateResetToken(userId: string): Promise<string> {
    // Generate a unique reset token (you can use libraries like uuid)
    const resetToken = ''; // Generate your reset token here
    // Save the reset token in the database with an expiration time
    // This could be a separate table or a field in the user document
    await this.UserService.saveResetToken(userId, resetToken);
    return resetToken;
}



private async validateResetToken(token: string): Promise<string | null> {
    // Lookup the reset token in the database
    const userId = await this.UserService.findUserIdByResetToken(token);
    // Check if the token is valid and not expired
    // You may want to check expiration time and other validations here
    return userId;
}

private async hashedPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
}

@Get('infProfile')
@UseGuards(AuthMiddleware)
async getProfile1(@Request() req) {
  const userProfile = await this.UserService.getUserProfileWithDepartement(req.user._id);
  return userProfile;
}

}


