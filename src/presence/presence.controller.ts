import { Body, Controller, Delete, Get, NotFoundException, Param, Post,Put,Request, UseGuards } from '@nestjs/common';
import { PresenceService } from './presence.service';
import { PresenceDto } from './dto/Presence.dto';
import { PresenceDocument } from './models/presence.model';
import { AuthhGuard } from 'src/auth/guards/auth.guard';
import { AuthMiddleware } from 'src/auth/guards/user.guard';

@Controller('presence')
export class PresenceController {
    constructor(private readonly presenceService: PresenceService) {}
  
    @Post(':EmailUser') 
    async create(@Body() data: any, @Param('EmailUser') EmailUser: string): Promise<PresenceDto> {
      const { NombrePresence, Mois } = data; 
      const PresenceEmploye = await this.presenceService.create(
        NombrePresence,
        Mois,
        EmailUser 
      );
      return PresenceEmploye;
    }
    
  
    @Get() 
    async afficherPresence() {
      return  this.presenceService.find()
   
    } 


  
@UseGuards(AuthhGuard , AuthMiddleware)
    @Get('/User')
    async findByUser(@Request() req: any){
        const id = req.user.Email 
        console.log(id)
        if (!id) {
            throw new Error('User not authenticated');
        }
        
        return this.presenceService.findByUser(id);
    }
    @Get('historique/:EmailUser')
    async findByUserHistorique(@Param('EmailUser')EmailUser : string){
      
        return this.presenceService.findByUser(EmailUser);
    }

 
@Delete(':user/:PresenceId/delete')
async deleteSoldeForUser(@Param('user') user: string, @Param('PresenceId') PresenceId: string) {
  const deletedSolde = await this.presenceService.deletePresenceForUser(user, PresenceId);
  if (!deletedSolde) {
    throw new NotFoundException(`Presence with ID ${PresenceId} for user ${user} not found`);
  }
  return { message: 'Solde deleted successfully' };
}


@Put(':presenceId/update')
  async updateSolde(
    @Param('presenceId') presenceId: string,
    @Body() updateData: Partial<PresenceDto>
  ): Promise<PresenceDto> {
    const updatedPresence = await this.presenceService.updatePresence(presenceId, updateData);
    if (!updatedPresence) {
      throw new NotFoundException(`Solde with ID ${presenceId} not found`);
    }
    return updatedPresence;
  }
  }