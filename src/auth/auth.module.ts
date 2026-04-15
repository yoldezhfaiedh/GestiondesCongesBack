import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { JwtModule, JwtService } from '@nestjs/jwt';

import { UsersModule } from '../users/users.module'

import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

import { JwtAuthGuard } from './guards/jwt.guard';
import { JwtStrategy } from './guards/jwt.strategy';
import { UsersService } from 'src/users/users.service';
import { AuthhGuard } from './guards/auth.guard';
import { MailModule } from 'src/mail/mail.module';
import { NodeMailerService } from 'src/mail/mail.service';
import { MailController } from 'src/mail/mail.controller';
import { smsModule } from 'src/sms/sms.module';
import { AuthMiddleware } from './guards/user.guard';
// import { AuthMiddleware } from './guards/user.guard';

@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: 'secret',
        signOptions: { expiresIn: '3600s' },
      }),
    }),
    MailModule,smsModule ],
  controllers: [AuthController,MailController],
  providers: [AuthService, JwtAuthGuard, JwtStrategy, AuthhGuard, NodeMailerService],
})
export class AuthModule 
implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .forRoutes('/demandeconge/deposer' , '/Users/User' , '/presence/User' , '/demandeconge/User' ,'/auth/Profile' ,'/auth/Role'  ,  '/solde/user' , '/solde/soldeAnnee'  , 'demandeconge/conges/en-cours' , 'notifications/notifs' , 'auth/infProfile'  , 'messaging/' , '/demandeconge/by-Manager','/demandeconge/accepter' , '/demandeconge/ValiderDecision' , '/demandeconge/refuser' ,  '/demandeconge/InvaliderDecision','Dates/appointments'   );
  }
}