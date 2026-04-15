import { Module, forwardRef } from '@nestjs/common';
import { DemandeCongeController } from './demande-conge.controller';
import { DemandeCongeService } from './demande-conge.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Conge, CongeSchema } from './models/demande-conge.model';
import { TypeCongeModule } from 'src/type-conge/type-conge.module';
import { TypeCongeService } from 'src/type-conge/type-conge.service';
import { AuthModule } from 'src/auth/auth.module';
import { AuthService } from 'src/auth/auth.service';
import { JwtService } from '@nestjs/jwt';
import { AuthhGuard } from 'src/auth/guards/auth.guard';
import { NodeMailerService } from 'src/mail/mail.service';
import { UsersService } from 'src/users/users.service';
import { UsersModule } from 'src/users/users.module';
import { DepartementModule } from 'src/departement/departement.module';
import { NotificationsModule } from 'src/notifications/notifications.module';
import { SoldeModule } from 'src/solde/solde.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Conge.name, schema: CongeSchema }]), TypeCongeModule , UsersModule,DepartementModule, NotificationsModule, SoldeModule
  ],
  controllers: [DemandeCongeController], 
  providers: [DemandeCongeService,JwtService, NodeMailerService,AuthService], 
})
export class DemandeCongeModule {}
