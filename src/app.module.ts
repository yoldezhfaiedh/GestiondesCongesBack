import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './auth/auth.module';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { MailModule } from './mail/mail.module';
import { HandlebarsModule } from '@gboutte/nestjs-hbs';
import { PasswordModule } from './password/password.module';
import { smsModule } from './sms/sms.module';
import { UsersModule } from './users/users.module';
import { DemandeCongeModule } from './demande-conge/demande-conge.module';


import Joi from 'joi';
import { TypeCongeController } from './type-conge/type-conge.controller';
import { TypeCongeService } from './type-conge/type-conge.service';
import { TypeCongeModule } from './type-conge/type-conge.module';
import { DepartementController } from './departement/departement.controller';
import { DepartementService } from './departement/departement.service';
import { DepartementModule } from './departement/departement.module';
import { SoldeController } from './solde/solde.controller';
import { SoldeService } from './solde/solde.service';
import { SoldeModule } from './solde/solde.module';
import { PresenceController } from './presence/presence.controller';
import { PresenceService } from './presence/presence.service';
import { PresenceModule } from './presence/presence.module';
import { NotificationsService } from './notifications/notifications.service';
// import { NotificationsModule } from './notifications/notifications.module';
import { ScheduleModule } from '@nestjs/schedule';
// import { ControllerService } from './controller/controller.service';
import { ChatsModule } from './chats/chats.module';
import { GatewayModule } from './gateway/gateway.module';
import { WebsocketsModule } from './websockets/websockets.module';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { DatesModule } from './dates/dates.module';
import { NotificationsModule } from './notifications/notifications.module';
import { MessagingController } from './messaging/messaging.controller';
import { MessagingModule } from './messaging/messaging.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    // ServeStaticModule.forRoot({
    //   rootPath: join(__dirname, '..', 'static'),
    // }),
    EventEmitterModule.forRoot({
      global: true
    }),
    UsersModule,
    AuthModule,
    MailModule,
    PasswordModule,
    MongooseModule.forRoot('mongodb+srv://yoldezhfaiedh:admin@cluster0.qs2txnj.mongodb.net/', {
      // connectionTimeoutMS: 5000, // Timeout de connexion en millisecondes (5 secondes)
      socketTimeoutMS: 10000, // Timeout de socket en millisecondes (5 secondes)
    }),
    ScheduleModule.forRoot(),

    MailModule,
    ConfigModule,
    DemandeCongeModule,
    smsModule,
    TypeCongeModule,
    DepartementModule,
    SoldeModule,
    PresenceModule,
    NotificationsModule,
    // ChatsModule,
    // GatewayModule,
    WebsocketsModule,
    DatesModule,
    MessagingModule
  ],

})
export class AppModule {}
