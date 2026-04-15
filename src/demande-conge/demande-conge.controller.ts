import { Body, Controller, Post, Get, Put,Delete,Param,Query, UseGuards, Request,  ParseFilePipeBuilder,  NotFoundException, UseInterceptors, UploadedFile, Bind } from '@nestjs/common';
import { DemandeCongeService } from './demande-conge.service';
import { AuthhGuard } from 'src/auth/guards/auth.guard';
import { CongeDetails } from './CongeDetails';
import { CongeDto } from './dto/Conge.dto';
import { InjectModel } from '@nestjs/mongoose';
import { TypeConge, TypeCongeDocument } from 'src/type-conge/models/TypeConge.model';
import { Model } from 'mongoose';
import { types } from 'joi';
import { Conge, CongeDocument } from './models/demande-conge.model';
import { JwtAuthGuard } from 'src/auth/guards/jwt.guard';
import { RoleGuard } from 'src/auth/guards/Role.guard';
import { AuthMiddleware } from 'src/auth/guards/user.guard';
import {FileInterceptor} from  '@nestjs/platform-express'
import { Express } from 'express';
// import { SampleDto } from './dto/SampleDto';
import multerOptions from './multer-config'; // Importez vos options multer ici
import uploadFile from 'src/file'


@Controller('demandeconge')
export class DemandeCongeController {
constructor(private readonly DemandecongeService: DemandeCongeService) {}
@UseGuards(AuthhGuard)
@UseInterceptors(FileInterceptor('image'))
@Post('/deposer')
async create(
  @Body() data: any,
  @Request() req: any,
  @UploadedFile() file: Express.Multer.File,
): Promise<any> {
  try {
    const UserEmail = req.user.Email;
    console.log(UserEmail);
    if (!UserEmail) {
      throw new Error('false');
    }
    if (!file) {
      throw new Error('Veuillez télécharger une image.');
    }
    const { NomDemande, Date_debut, Date_fin, statut, typeCongeNom, NombreJours } = data;
    const imageName = await uploadFile(file, 'conges');

    const NewConge = await this.DemandecongeService.create(
      file, NomDemande, Date_debut, Date_fin, statut, NombreJours, typeCongeNom, UserEmail, imageName
    );

    return NewConge;
  } catch (error) {
    return {
      response: {
        data: error.message // retourne le message d'erreur dans response.data
      }
    };
  }
}


 @UseGuards(AuthhGuard) // Assuming you're using JWT authentication
@Get('/conges/en-cours')
async getCongesEnCoursForCurrentUser(@Request() req:any): Promise<Conge[]> {
  try {
 const userId = req.user._id;
 console.log(userId)
    return await this.DemandecongeService.getCongesByStatutandUser('En cours', userId);
  } catch (error) {
    console.error('Erreur lors de la récupération des congés en cours pour l\'utilisateur connecté:', error.message);
    throw error;
  }
}


   // @UseGuards(AuthhGuard)
    // @Get(':id')
    // getUser(@Param('id') id: string): Promise<CongeDto | null> {
    //   return this.DemandecongeService.findById(id);
    // }

    // @Put(':id')
    // Update(@Param('id') id: string, @Body() body: CongeDto) {
    //   return this.DemandecongeService.Update(id, body);
    // }
  
    @Delete('/:id')
    Delete(@Param('id') id: string) {
      return this.DemandecongeService.Delete(id);
    }
      
    @Get('hello')
    getConge() {
      return this.DemandecongeService.find();
    }

    @Get("EnAttente_DeConfirmation")
    async getCongeEnAttente() {
      const statuts =  ['Acceptée En attente de confirmation' , 'Refusée En attente de confirmation']
      return this.DemandecongeService.findByStatutEnAttente(statuts);
    }
    @Get("EnCours")
    async getCongeEnCours1() {
      const statuts =  ['En cours']
      return this.DemandecongeService.findByStatutEnAttente(statuts);
    }
    // @Get(':id')
    // async getManagerByUserId(@Param('congeId') userId: string) {
    

    //   const Manager = await this.DemandecongeService.findManagerByUserId(userId);
    //   console.log("hello" )
    //   if (!Manager) {
    //     throw new NotFoundException("Manager non trouvé pour l'utilisateur spécifié.");
    //   }
    //   return Manager;
    // }
  //   @Get('ByDebut')
  // async getCongesByDateDebut(
  //   @Query('Date_debut') Date_debut: Date,
  //   // @Query('dateFin') dateFin: string,
  // ) {
  //   const conge = await this.DemandecongeService.getCongesByDateDebut(Date_debut)
  //     // (dateFin),
  
  //   return { conge };
  // }

  // @Get('ByFin')
  // async getCongesByDatefin(
  //   @Query('Date_fin') Date_fin: Date,
  // ) {
  //   const conge = await this.DemandecongeService.getCongesByDateDebut(Date_fin)
  
  //   return { conge };
  // }

  // @Get('Statut')
  // async getCongesByStatut(
  //   @Query('statut') statut: string,
  // ) {
  //   const conge = await this.DemandecongeService.findByStatut(statut)
  
  //   return { conge };
  // }
  
  @Post('/AnnulerDemande/:id')
  async AnnulerDemande(@Param('id') id: string): Promise<string> {
    try {
      const message = await this.DemandecongeService.AnnulerDemande(id);
      return message; 
    } catch (error) {
      return error.message; 
    }
  }

// Manager
@UseGuards(AuthMiddleware)

  @Post('/accepter/:id')
  async accepterDemande(@Param('id') id: string ,@Request() req:any): Promise<string> {
    try {
      const authenticatedUser = req.user

      const message = await this.DemandecongeService.accepterDemande(id,authenticatedUser);
      return message;
    } catch (error) {
      return error.message; 
    }
  }
  @UseGuards(AuthMiddleware)


  @Post('/Refuser/:id')
  async RefuserDemande(@Param('id') id: string ,@Request() req:any): Promise<string> {
    try {
      const authenticatedUser = req.user

      const message = await this.DemandecongeService.RefuserDemande(id , authenticatedUser);
      return message;
    } catch (error) {
      return error.message; 
    }
  }

  @Get("EnCours/:ManagerId")
  async getCongeEnCours(@Param('ManagerId') ManagerId: string) {
    const statuts =  ['En cours' ]
    return this.DemandecongeService.findByStatutEnCours(statuts , ManagerId);
  }

  //Rh
  // @Post('/accepterDemandeManager')
  // async accepterDemandeManager(@Body('id') id: string): Promise<string> {
  //   try {
  //     const message = await this.DemandecongeService.accepterDemandeManger(id);
  //     return message;
  //   } catch (error) {
  //     return error.message; 
  //   }
  // }

  // @Post('/RefuserDemandeManager')
  // async RefuserDemandeManger(@Body('id') id: string): Promise<string> {
  //   try {
  //     const message = await this.DemandecongeService.RefuserDemandeManager(id);
  //     return message;
  //   } catch (error) {
  //     return error.message; 
  //   }
  // }
  //validation RH  seulement 
@UseGuards(AuthMiddleware)
  @Post('/ValiderDecision/:id')
  async validationDecision(@Param('id') id: string , @Request() req:any): Promise<string> {
    try {
      const authenticatedUser=  req.user
      const message = await this.DemandecongeService.validationDecision(id,authenticatedUser);
      return message;
    } catch (error) {
      return error.message; 
    }
  }
  
  // @Post('/ValiderRefus')
  // async ValiderRefus(@Body('id') id: string): Promise<string> {
  //   try {
  //     const message = await this.DemandecongeService.validationRefus(id);
  //     return message;
  //   } catch (error) {
  //     return error.message; 
  //   }
  // }
  

@UseGuards(AuthMiddleware)
  @Post('/InvaliderDecision/:id')
  async inValiderDecision(@Param('id') id: string ,@Body('justification' ) justification: string , @Request() req:any): Promise<string> {
    try {
     const authenticatedUser = req.user
      const message = await this.DemandecongeService.InvalidationDecision(id , justification ,authenticatedUser);
      return message;
    } catch (error) {
      console.log('error')
      return ('false'); 
    }
  }
  

  // @Post('/InvaliderRefus')
  // async inValiderRefus(@Body('id') id: string ,@Body('justification') justification: string): Promise<string> {
  //   try {

  //     const message = await this.DemandecongeService.InvalidationRefus(id , justification );
  //     return message;
  //   } catch (error) {
  //     console.log('error')
  //     return ('false'); 
  //   }
  // }
  
  @UseGuards(AuthMiddleware )
    @Get('/User')
    async findByUser(@Request() req: any){
      const User = req.user._id
            console.log(User)
      //  const user = req.user._id
      if (!User) {
          throw new Error('false');
      }
        
        return this.DemandecongeService.findByUser(User);
    }
    @Get('findall')
    async findAll(@Query('page') page: number, @Query('pageSize') pageSize: number): Promise<{ demandes: CongeDocument[], totalPages: number }> {
      return this.DemandecongeService.findAll(page, pageSize);
    }


    @Get('date_fin') 
    async getCongesByDateFin(@Query('Date_fin') Date_fin: Date): Promise<Conge[]> {
      return await this.DemandecongeService.getCongesByDateFin(Date_fin);
    }

    @Get('date_debut') 
    async getCongesByDateDebut(@Query('date_Debut') date_Debut: Date): Promise<Conge[]> {
      return await this.DemandecongeService.getCongesByDateFin(date_Debut);
    }

    @Get('statut') 
    async getCongesByStatut(@Query('statut') statut: string): Promise<Conge[]> {
      return await this.DemandecongeService.getCongesByStatut(statut);
    }
    @Get('nom') 
    async getCongesByNom(@Query('nom') nom: string): Promise<Conge[]> {
      return await this.DemandecongeService.getCongesByNomDemande(nom);
    }

    @Get('typeConge') 
    async getCongesByType1(@Query('typeConge') typeConge: string): Promise<Conge[]> {
      return await this.DemandecongeService.getCongesByType(typeConge);
    }


    @Put(':id')
    async update(@Param('id') id: string, @Body() body: CongeDto): Promise<any> {
      try {
        return await this.DemandecongeService.Update(id, body);
      } catch (error) {
        throw error;
      }
    }
    @Get('by-Manager')
    @UseGuards(AuthMiddleware) // Utilisation des middlewares ici
    async getCongesByManager(@Request() req: any){
      const Role = req.user.Role
      console.log(Role)
      if (Role == "Manager")
      try {
        const conges = await this.DemandecongeService.getCongesByManager();
        return conges;
      } catch (error) {
        console.error('Erreur lors de la récupération des congés par Manager:', error.message);
        throw new Error('Erreur interne du serveur');
      }
    }
    // //uplod file
    // @Post('file')
    // @UseInterceptors(FileInterceptor('file', multerOptions))
    // uploadFile(
    //     @Body() body: SampleDto,
    //     @UploadedFile() file: Express.Multer.File,
    // ) {
    //     return {
    //         body,
    //         file: file.filename, // En renvoyant le nom de fichier stocké
    //     };
    // }

    // @Post('file/pass-validation')
    // @UseInterceptors(FileInterceptor('file', multerOptions))
    // uploadFileAndPassValidation(
    //     @Body() body: SampleDto,
    //     @UploadedFile(
    //         new ParseFilePipeBuilder()
    //             .addFileTypeValidator({
    //                 fileType: 'json',
    //             })
    //             .build({
    //                 fileIsRequired: false,
    //             }),
    //     )
    //     file?: Express.Multer.File,
    // ) {
    //     return {
    //         body,
    //         file: file?.filename, // En renvoyant le nom de fichier stocké
    //     };
    // }

    // @Post('file/fail-validation')
    // @UseInterceptors(FileInterceptor('file', multerOptions))
    // uploadFileAndFailValidation(
    //     @Body() body: SampleDto,
    //     @UploadedFile(
    //         new ParseFilePipeBuilder()
    //             .addFileTypeValidator({
    //                 fileType: 'image/jpeg',
    //             })
    //             .build(),
    //     )
    //     file: Express.Multer.File,
    // ) {
    //     return {
    //         body,
    //         file: file.filename, // En renvoyant le nom de fichier stocké
    //     };
    // }
}



    
    
  
  