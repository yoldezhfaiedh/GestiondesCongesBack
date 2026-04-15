
import { MongooseModule } from '@nestjs/mongoose';
import { DemandeCongeService } from 'src/demande-conge/demande-conge.service';
import { DemandeCongeModule } from 'src/demande-conge/demande-conge.module';
import { Module, forwardRef } from '@nestjs/common';
import { Departement, DepartementSchema } from './models/Departement.model';
import { DepartementService } from './departement.service';
import { DepartementController } from './departement.controller';
import { UsersModule } from 'src/users/users.module';
import { UsersService } from 'src/users/users.service';

@Module({
  imports: [ forwardRef(() => UsersModule), MongooseModule.forFeature([{ name: Departement.name , schema: DepartementSchema}]) ], 
  controllers: [DepartementController],
    providers: [DepartementService  ],
    exports:[DepartementService],
  })
  export class DepartementModule {}  