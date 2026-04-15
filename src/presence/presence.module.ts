import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { AuthhGuard } from 'src/auth/guards/auth.guard';
import { AuthService } from 'src/auth/auth.service';
import { Presence, PresenceSchema } from './models/presence.model';
import { PresenceController } from './presence.controller';
import { PresenceService } from './presence.service';
import { UsersModule } from 'src/users/users.module';
import { AuthMiddleware } from 'src/auth/guards/user.guard';
import { SoldeService } from 'src/solde/solde.service';
import { SoldeModule } from 'src/solde/solde.module';
import { NotificationsModule } from 'src/notifications/notifications.module';

@Module({
  imports: [MongooseModule.forFeature([{ name: Presence.name , schema: PresenceSchema}]) , UsersModule , NotificationsModule ],
  controllers: [PresenceController],
  providers: [PresenceService,JwtService,AuthhGuard,AuthService ,AuthMiddleware],
  exports:[PresenceService ]
})
export class PresenceModule {}
