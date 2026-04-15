import { Body, Controller, Delete, Get, HttpCode, HttpStatus, NotFoundException, Param, Post } from '@nestjs/common';
import { TypeCongeService } from './type-conge.service';
import { TypeDto } from './Dto/TypeConge.dto';
import { TypeCongeDocument } from './models/TypeConge.model';

@Controller('typeDemande')
export class TypeCongeController {
  constructor(private readonly typeCongeService: TypeCongeService) {}

  @Post()
  async create(@Body() typeDto: TypeDto): Promise<TypeDto> {
    const { Nom } = typeDto;
    const existingDepartement = await this.typeCongeService.findbynom(Nom);
    if (existingDepartement) {
      throw new NotFoundException('Le type existe déjà.');
    }
    const newType = await this.typeCongeService.createTypeConge(Nom);
    return newType;
  }
  
  @Get()
  async getAllTypeConge(): Promise<TypeCongeDocument[]> {
      return await this.typeCongeService.getAllTypeConge();
  }
  @Delete(':Nom')
    @HttpCode(HttpStatus.NO_CONTENT) // Utilisé pour indiquer un code de statut 204 pour la suppression réussie
    async deleteTypeConge(@Param('Nom') Nom: string): Promise<void> {
        await this.typeCongeService.deleteTypeConge(Nom);
    }
}
