import { Body, Controller, Get, NotFoundException, Param, Post, UseGuards, Request, Query, InternalServerErrorException, UseInterceptors, UploadedFile, Bind, Put, Delete } from '@nestjs/common';
import { SoldeService } from './solde.service';
import { SoldeDto } from './dto/Solde.dto';
import { AuthMiddleware } from 'src/auth/guards/user.guard';
import { Solde } from './Models/solde.model';
import { Presence } from 'src/presence/models/presence.model';
import { Express } from 'express'

@Controller('solde')
export class SoldeController {
  constructor(private readonly soldeService: SoldeService

  ) {}
  @Post()
  async create(@Body() data: any): Promise<string> {
    const { Solde, Annee, Email } = data;
    const result = await this.soldeService.createSolde(Solde, Annee, Email);
    return result.message;
  }
  @Post('hello')
  async create1(@Body() data: any) {
    const {  IdPresence , UserEmail,
    } = data;
    const SoldeEmploye = await this.soldeService.createAnneeSuivante( IdPresence , UserEmail,
      );
    return SoldeEmploye ;
  }

//  @Post('calculer-mettre-a-jour')
//   async calculerEtMettreAJourSolde(): Promise<string> {
//     try {
//       await this.soldeService.calculerEtMettreAJourSolde();
//       return 'Solde mis à jour avec succès';
//     } catch (error) {
//       console.error(error);
//       return 'Une erreur s\'est produite lors de la mise à jour du solde';
//     }
//   }
// @Post(':user/update/:IdPresence')
// async updateSoldeForUser(@Param('user') user: string, @Param('IdPresence') IdPresence: string) {
//   try {
//     await this.soldeService.calculerEtMettreAJourSolde(user,IdPresence);
//     return { message: 'Solde mis à jour avec succès' };
//   } catch (error) {
//     console.error('Erreur lors de la mise à jour du solde :', error);
//     throw new InternalServerErrorException('Une erreur est survenue lors de la mise à jour du solde');
//   }
// }

@Post(':user/update')
async updateSoldeForUser(@Param('user') user: string) {
  try {
    const message = await this.soldeService.calculerEtMettreAJourSolde(user);
    return { message }; // Retourner le message du service
  } catch (error) {
    console.error('Erreur lors de la mise à jour du solde :', error);
    throw new InternalServerErrorException('Une erreur est survenue lors de la mise à jour du solde');
  }
}

// @Post('calculer-solde')
// async calculerEtMettreAJourSolde(@Body('User') User: string) {
//     await this.soldeService.calculerEtMettreAJourSolde(User);
//     return { message: 'Le solde a été calculé et mis à jour avec succès.' };
// }

  @Get('')
  //middleware userid token
  async getUserSolde(@Param('userId') userId: string) {
    const solde = await this.soldeService.findSoldeByUserId(userId);
    if (!solde) {
      throw new NotFoundException("L'utilisateur n'a pas de solde associé.");
    }
    return solde;
  }



  @UseGuards(AuthMiddleware ) // Apply authentication middleware
  @Get('User') // Endpoint for fetching solde
  async getSoldeByUser(@Request() req: any): Promise<Solde[]> {
    try {
      const userId = req.user.Email; // Extract user id from request
      console.log(userId); // Log the userId for debugging purposes
      return await this.soldeService.getSoldeByUserId(userId); // Await the result of service method
    } catch (error) {
      console.error('Error fetching solde by userId:', error.message);
      throw error;
    }
  }

  @UseGuards(AuthMiddleware) // Apply authentication middleware
  @Get('solde') // Endpoint for fetching solde
  async getSoldeByYear(@Request() req: any, @Query('year') year: number): Promise<Solde[]> {
    try {
      const userId = req.user.id; // Extract user id from request
      console.log(userId); // Log the userId for debugging purposes
      return await this.soldeService.getSoldeByUserIdAndYear(userId, year); // Await the result of service method
    } catch (error) {
      console.error('Error fetching solde by userId and year:', error.message);
      throw error;
    }
  }




  @Get('Allsolde') 
  async getallSolde(): Promise<Solde[]> {
    try {
      
      return await this.soldeService.getallSolde();
    } catch (error) {
      console.error('Error fetching solde :', error.message);
      throw error;
    }
  }

  @Post(':User/sous') 
  async sous(@Body('User') User: string, @Body('joursConges') joursConges: number ) {
  try{
   const sous=  await this.soldeService.soustraireJoursConges(User, joursConges); 
      console.log('validé')

   return sous
  }catch(error) { console.log('erreur')}
}


@Delete(':user/:soldeId/delete')
  async deleteSoldeForUser(@Param('user') user: string, @Param('soldeId') soldeId: string) {
    const deletedSolde = await this.soldeService.deleteSoldeForUser(user, soldeId);
    if (!deletedSolde) {
      throw new NotFoundException(`Solde with ID ${soldeId} for user ${user} not found`);
    }
    return { message: 'Solde deleted successfully' };
  }

  @Put(':soldeId/update')
  async updateSolde(
    @Param('soldeId') soldeId: string,
    @Body() updateData: Partial<SoldeDto>
  ): Promise<SoldeDto> {
    const updatedSolde = await this.soldeService.updateSolde(soldeId, updateData);
    if (!updatedSolde) {
      throw new NotFoundException(`Solde with ID ${soldeId} not found`);
    }
    return updatedSolde;
  }
}
