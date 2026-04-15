import { Body, Controller, Get, Param, Post ,Delete, NotFoundException} from '@nestjs/common';
import { DepartementService } from './departement.service';
import DepartementDto from './departement.dto'
import { DepartementDocument } from './models/Departement.model';
import { UsersService } from 'src/users/users.service';
import { UserDetails } from 'src/users/UserDetails';
import { UserDto } from 'src/users/dto/users.dto';
import { UserDocument, User } from 'src/users/models/users.models';
import { Departement } from './models/Departement.model';


@Controller('departement')
export class DepartementController {
  constructor(private readonly departementService: DepartementService ,private readonly usersService: UsersService  ) {}
@Post()
  async create(@Body() data: { NomDepartement: string; EmailUser: string }): Promise<DepartementDocument> {
    const { NomDepartement, EmailUser } = data;
 const existingDepartement = await this.departementService.findbynom(NomDepartement);
    if (existingDepartement) {
      throw new NotFoundException('Le département existe déjà.');
    }
    const newDepartement = await this.departementService.create(NomDepartement, EmailUser);
   
    return newDepartement;
  }

        @Delete(":id")
        async delete(@Param('id') id: string) {
          return await this.departementService.Delete(id);
        }
    // @Get("/")
    // async GetByNom(@Param('NomDepartement') NomDepartement: string): Promise<DepartementDocument| null> {
    //     console.log("error")

    //     return  this.departementService.findDepartementByNom(NomDepartement);
    // }

    // @Get()
    // getDepartement() {
    //   return this.departementService.find();
    // }


    @Post(':departementId/addManager/')
    async addManagerToDepartement(
      @Param('departementId') departementId: string,
      @Body('EmailUser') EmailUser: string,
    ) {
      return await this.departementService.addManagerToDepartement(departementId, EmailUser);
    }

    @Get()
    async getDepartement(): Promise<Departement[]> {
      return this.departementService.findWithManagers();
    }


    @Post(':departementId/RemoveManager/')
    async RemoveManagerfromDepartement(
      @Param('departementId') departementId: string,
      @Body('EmailUser') EmailUser: string,
    ) {
      return await this.departementService.removeManagerFromDepartement(departementId, EmailUser);
    }
   
  }
  

