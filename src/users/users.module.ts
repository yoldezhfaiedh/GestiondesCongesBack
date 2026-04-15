import { forwardRef, Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './models/users.models';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { JwtService } from '@nestjs/jwt';
import { AuthhGuard } from 'src/auth/guards/auth.guard';
import { AuthService } from 'src/auth/auth.service';
import { smsModule } from 'src/sms/sms.module';
import { SmsService } from 'src/sms/sms.service';
import { DepartementModule } from 'src/departement/departement.module';
import { DemandeCongeModule } from 'src/demande-conge/demande-conge.module';
import { TypeCongeModule } from 'src/type-conge/type-conge.module';
import { AuthMiddleware } from 'src/auth/guards/user.guard';

@Module({
  imports: [MongooseModule.forFeature([{ name: User.name , schema: UserSchema}]),
  forwardRef(() => DepartementModule)], 
  controllers: [UsersController],
  providers: [UsersService,JwtService,AuthhGuard,AuthService , AuthMiddleware, ],
  exports:[UsersService ]
})
export class UsersModule {}
