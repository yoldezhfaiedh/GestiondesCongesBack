import { ExistingUserDto } from 'src/users/dto/existingUser.dto';
import { UserDetails } from 'src/users/UserDetails';
import { Injectable, HttpStatus, HttpException } from '@nestjs/common';

import * as bcrypt from 'bcrypt';
import { UserDto } from 'src/users/dto/users.dto';
import { NodeMailerService } from 'src/mail/mail.service';
import { UsersService } from 'src/users/users.service';
import { JwtService } from '@nestjs/jwt';
import { error } from 'console';
import { randomBytes } from 'crypto';
import { ExistUserDto } from 'src/users/dto/exisituser.dto';
import { JwtPayload } from 'jwt-decode';
import { User } from 'src/users/models/users.models';

@Injectable()
export class AuthService {
  constructor(
    private NodeMailerService: NodeMailerService,
    private userService: UsersService,
    private jwtService: JwtService,
  ) {}

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  async register(user: any): Promise<UserDetails | any> {
    const { Nom, Email, Role, password, Prenom,Departement,idConge } = user;

    const existingUser = await this.userService.findByEmail(Email);

    if (existingUser) {
      throw new HttpException(
        'An account with that email already exists!',
        HttpStatus.CONFLICT,
      );
    }

    const hashedPassword = await this.hashPassword(password);
    

    try {
      const newUser = await this.userService.create(
        Nom,
        Email,
        Role,
        hashedPassword,
        Prenom,
        Departement,
        // idConge,
        '', // emailtoken
      );

      // Generate email confirmation token
      const emailToken = await this.generateEmailConfirmationToken(Email);

      // Send confirmation email
      await this.sendConfirmationEmail(newUser.Email, emailToken);

      // await this.confirmAccount(newUser.Email);

      return newUser;
    } catch (error) {
      console.error('Error during registration:', error);
      throw new HttpException(
        'Registration failed',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
//   async sendConfirmationEmail(Email: string, token: string): Promise<void> {
//     const confirmationLink = `http://localhost:5000/auth/confirm-account?token=${token}`;
//     const subject = 'Confirmation Email';
// const templatePath = path.resolve(__dirname, '..', '..','src', 'mail', 'templates', 'confirmationEmail.hbs');
//     const template = fs.readFileSync(templatePath, 'utf8');

//     const compiledTemplate = Handlebars.compile(template);
//     const htmlContent = compiledTemplate({ confirmationLink });

//     try {
//         await this.NodeMailerService.sendMail(Email, subject, htmlContent);
//         console.log('Confirmation email sent successfully');
//     } catch (error) {
//         console.error('Error sending confirmation email:', error);
//         throw new HttpException(
//             'Failed to send confirmation email',
//             HttpStatus.INTERNAL_SERVER_ERROR,
//         );
//     }
// }
  async generateEmailConfirmationToken(Email: string): Promise<string> {
    const payload = { Email };
    return this.jwtService.sign(payload, { expiresIn: '60m' }); 
  }
  async sendConfirmationEmail(email: string, token: string): Promise<void> {
    const url = `http://localhost:5000/auth/confirm-account?token=${token}`;
    const subject = 'Confirmation Email';
    const htmlContent = `<p>Please click the following link to confirm your email: <a href="${url}">${url}</a></p>`;
    
    await this.NodeMailerService.sendMail({
      to: email, // Email du Manager
      subject: 'Confirmation Email', // Sujet de l'e-mail
      url:`http://localhost:5000/auth/confirm-account?token=${token}`,
      template: 'Content of the email template'
    });       
}


  // async confirmAccount(token: string): Promise<boolean> {
  //   try {
  //     const payload = this.jwtService.verify(token);
  //     const { Email } = payload;
  //     await this.userService.confirmUserAccount(Email);
  //     return true;
  //   } catch (error) {
  //     throw new HttpException('Invalid or expired token', HttpStatus.BAD_REQUEST);
  //   }
  // }
  async doesPasswordMatch(
    password: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }
  
  // validation
  async validateUser(
    Email: string,
    password: string,
  ): Promise<User | null> {
    const user = await this.userService.findByEmail(Email);
    const doesUserExist = !!user;

    if (!doesUserExist) return null;
    const doesPasswordMatch = await this.doesPasswordMatch(
      password,
      user.password,
    );

    if (!doesPasswordMatch) return null;

    
    return user;
    
  }



  //-----
  async login(
    existingUser: ExistingUserDto,
  ): Promise<{user: ExistUserDto, token: string } | null> {
    const { Email, password  } = existingUser;
    const user = await this.validateUser(Email, password);
    try {
      if (! user.isVerified) {
        throw new HttpException('Account not activated!', HttpStatus.FORBIDDEN);
    }
      if (!user) {
        throw new HttpException('invalid!', HttpStatus.UNAUTHORIZED);
      }
     


      const jwt = await this.jwtService.signAsync({ user }, { expiresIn: '1d' }); // Modifiez ici la durée de validité

      return { user:user , token: jwt };
    } catch (error) {
      throw new HttpException('invalid!', HttpStatus.UNAUTHORIZED);
    }
  }

  validateToken(token: string) {
    return this.jwtService.verify(token, {
      secret: 'secret',
    });
  }

  async verifyJwt(jwt: string): Promise<{ exp: number }> {
    try {
      const { exp } = await this.jwtService.verifyAsync(jwt);
      return { exp };
    } catch (error) {
      throw new HttpException('Invalid JWT', HttpStatus.UNAUTHORIZED);
    }
  }
  
  

  
  async decodeUserRoleFromToken(token: string): Promise<string | null> {
    try {
      const decodedToken: any = this.jwtService.verify(token);

      return decodedToken?.user?.Role || null;
    } catch (error) {
      console.error('Error decoding JWT token:', error);
      throw new HttpException('Invalid token or unable to decode role', HttpStatus.UNAUTHORIZED);
    }
  } 

  async decodeUserPrenomFromToken(token: string): Promise<string | null> {
    try {
      const decodedToken: any = this.jwtService.verify(token);

      return decodedToken?.user?.Prenom || null;
    } catch (error) {
      console.error('Error decoding JWT token:', error);
      throw new HttpException('Invalid token or unable to decode role', HttpStatus.UNAUTHORIZED);
    }
  }
  
  async decodeUserEmailFromToken(token: string): Promise<string | null> {
    try {
      const decodedToken: any = this.jwtService.verify(token);

      return decodedToken?.user?.Email || null;
    } catch (error) {
      console.error('Error decoding JWT token:', error);
      throw new HttpException('Invalid token or unable to decode role', HttpStatus.UNAUTHORIZED);
    }
  }


  //chat
  
  public async getUserFromAuthenticationToken(token: string) {
    const payload: JwtPayload = this.jwtService.verify(token, {
      secret: "secret"
    });
  
    const userId = payload.sub;
  
    if (userId) {
        return this.userService.findById(userId);
    }
  }

   async sendResetEmail(Email: string, token: string): Promise<void> {
    const url = `http://localhost:3000/auth/reset-password/${token}`;
      const subject = 'Récupération mot de passe';
      
      await this.NodeMailerService.sendMailReset({
        to: Email, // 
        subject: 'Récupération mot de passe', // Sujet de l'e-mail
        url:url,
        template: 'Content of the email template'
      });       
  }

}
