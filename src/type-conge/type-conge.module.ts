
import { MongooseModule } from '@nestjs/mongoose';
import { DemandeCongeService } from 'src/demande-conge/demande-conge.service';
import { DemandeCongeModule } from 'src/demande-conge/demande-conge.module';
import { Module } from '@nestjs/common';
import { TypeCongeService } from './type-conge.service';
import { TypeCongeController } from './type-conge.controller';
import { TypeConge, TypeModel, TypeSchema } from './models/TypeConge.model';

@Module({
    imports: [MongooseModule.forFeature([{ name: TypeConge.name , schema: TypeSchema}])],
    controllers: [TypeCongeController],
    providers: [TypeCongeService],
    exports:[TypeCongeService],
  })
  export class TypeCongeModule {}  