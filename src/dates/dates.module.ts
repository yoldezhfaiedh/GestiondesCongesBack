import { Module, forwardRef } from '@nestjs/common';

import { MongooseModule } from '@nestjs/mongoose';


import { UsersModule } from 'src/users/users.module';
import { Dates, DatesSchema } from './model/dates.model';
import { DatesController } from './dates.controller';
import { DatesService } from './dates.service';
import { AuthMiddleware } from 'src/auth/guards/user.guard';
import { AuthModule } from 'src/auth/auth.module';
import { JwtService } from '@nestjs/jwt';
import { AuthhGuard } from 'src/auth/guards/auth.guard';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Dates.name, schema: DatesSchema }]), UsersModule ,AuthModule
  ],
  controllers: [DatesController], 
  providers: [DatesService , AuthMiddleware , JwtService ], 
})
export class DatesModule {}
