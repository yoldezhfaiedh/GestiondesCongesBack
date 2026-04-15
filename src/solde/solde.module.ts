import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Solde } from './Models/solde.model';
import { SoldeController } from './solde.controller';
import { SoldeService } from './solde.service';
import { SoldeSchema } from './Models/solde.model';
import { UsersModule } from 'src/users/users.module';
import { PresenceModule } from 'src/presence/presence.module';
import { ScheduleModule } from '@nestjs/schedule';
import { AuthModule } from 'src/auth/auth.module';
import { AuthMiddleware } from 'src/auth/guards/user.guard';
import { JwtService } from '@nestjs/jwt';
import { NotificationsModule } from 'src/notifications/notifications.module';


@Module({
    imports: [MongooseModule.forFeature([{ name: Solde.name , schema: SoldeSchema}] ) 
    , UsersModule, PresenceModule ,AuthModule , NotificationsModule],
    controllers: [SoldeController],
    providers: [SoldeService , AuthMiddleware , JwtService],
    exports:[SoldeService ]
  })
  export class SoldeModule {}