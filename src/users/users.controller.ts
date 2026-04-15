import {
    Body,
    Controller,
    Delete,
    Get,
    HttpStatus,
    NotFoundException,
    Param,
    Post,
    Put,
    Query,
    Request,
    Res,
    UploadedFile,
    UseGuards,
    UseInterceptors,
    

  } from '@nestjs/common';
  import { Response } from 'express';
  import { UserDto } from './dto/users.dto';
  import { UsersService } from './users.service';
  import {JwtAuthGuard} from '../auth/guards/jwt.guard'
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserDetails } from './UserDetails';
import { AuthGuard } from '@nestjs/passport';
import { AuthhGuard } from 'src/auth/guards/auth.guard';
import { User, UserDocument } from './models/users.models';
import { SmsService } from 'src/sms/sms.service';
import { PhoneNumber } from 'twilio/lib/interfaces';
import { RoleGuard } from 'src/auth/guards/Role.guard';
import { Departement } from 'src/departement/models/Departement.model';
import { AuthMiddleware } from 'src/auth/guards/user.guard';
import { FileInterceptor } from '@nestjs/platform-express';

import uploadFile from 'src/file';
  @ApiTags('test')
  @Controller('users')
  export class UsersController {
    constructor(private readonly userService: UsersService) {}
    

    @Post()
    async create(@Body() data: any): Promise<UserDto> {
      const { Nom,  Email, Role, password,Prenom,emailToken,NomDepartement,
        // idConge
      } = data;
      const User = await this.userService.create(Nom,
        Email,
        Role,
        password,
        Prenom,
        emailToken,
        NomDepartement,
        // idConge
         
        
        );
      return User;
    }
    
  @Put(':id')
  async update(@Param('id') id: string, @Body() body: UserDto) {
    try {
      const updatedUser = await this.userService.Update222(id, body);
      if (!updatedUser) {
        throw new NotFoundException('User not found');
      }
      return updatedUser;
    } catch (error) {
      throw new Error(`Error updating user: ${error.message}`);
    }
  }

    // @UseGuards(AuthhGuard)
    // @Get(':id')
    // getUser(@Param('id') id: string): Promise<UserDetails | null> {
    //   return this.userService.findById(id);
    // }

    // @Put(':Email')
    // Update(@Param('Email') Email: string, @Body() body: UserDto) {
    //   return this.userService.Update(Email, body);
    // }
  
    @Delete('/:Email')
    DeleteUser(@Param('Email') Email: string) {
      return this.userService.Delete(Email);
    }
    
    @Get(':Email')
    getUserByEmail(@Param('Email') Email: string): Promise<UserDetails | null> {
      return this.userService.findByEmail(Email);
    }

    // @UseGuards(AuthMiddleware , AuthhGuard)
    @Get("User")
    getUserByEmail1( @Request() req:any): Promise<string> {
      const UserEmail = req.user
      console.log(UserEmail)
    
      if (!UserEmail) {
          throw new Error('false');
      }
      return UserEmail
      // return this.userService.findByEmail(Email);
    }

  //   @Put()
  // async updateUser(@Body() body: UserDto) {
  //   try {
  //     const updatedUser = await this.userService.Update1(body);
  //     return updatedUser;
  //   } catch (error) {
  //     console.error('Erreur lors de la mise à jour de l\'utilisateur:', error);
  //     throw error; 
  //   }
  // }
  @Get("profile")

  @UseGuards(AuthMiddleware)
  async getProfile(@Request() req) {
    const userProfile = await this.userService.getUserProfileWithDepartement(req.user._id);
    return userProfile;
  }
    @Get()
    getUsers() {
      return this.userService.find();
    }

    // @Get()
    // getUsers() {
    //   return this.userService.find();
    // }
    @Get('/:id')
    getUserById(@Param('id') id: string): Promise<UserDocument | null> {
      return this.userService.findById(id);
    }

    @Post('/block')
    async blockUser(@Body()  userDto: UserDto): Promise<void> {
      await this.userService.blockUser(userDto.Email);
    }

    @Post('/Unblock')
    async UnblockUser(@Body() userDto:UserDto): Promise<void> {
      await this.userService.UnblockUser(userDto.Email);
    }

    // @Put(':Email')
    // async updateUser(@Param('Email') Email: string, @Body() body: Partial<UserDto>) {
    //   try {
    //     const updatedUser = await this.userService.Update(Email, body);
    //     return updatedUser;
    //   } catch (error) {
    //     // Gérer les erreurs
    //   }}
    
    
    @Put(':id/photo')
    @UseInterceptors(FileInterceptor('image'))
    async updatePhoto(
      @Param('id') id: string,
      @UploadedFile() file: Express.Multer.File,
      @Res() res: Response 
    ): Promise<void> {
      try {
        if (!file) {
          console.log('No file provided.');
          res.status(HttpStatus.BAD_REQUEST).send('No file provided.');
          return;
        }
        const imageName = await uploadFile(file, 'profile');
        if (!imageName) {
          console.log('Error uploading file.');
          res.status(HttpStatus.INTERNAL_SERVER_ERROR).send('Error uploading file.');
          return;
        }
            const updatedUser = await this.userService.updatePhoto(id, imageName);
    
        if (!updatedUser) {
          console.log('Error updating user photo.');
          res.status(HttpStatus.INTERNAL_SERVER_ERROR).send('Error updating user photo.');
          return;
        }
            res.status(HttpStatus.OK).json(updatedUser);
        console.log('User photo updated successfully.');
      } catch (error) {
        console.error('Error updating user photo:', error);
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).send('Internal Server Error');
      }
    }
    
  }

  


        
    
  
  