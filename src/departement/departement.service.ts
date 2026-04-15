import { HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Departement, DepartementDocument } from './models/Departement.model';
import { Model } from 'mongoose';
import DepartementDto from './departement.dto';
import { UserDocument } from 'src/users/models/users.models';
import { UsersService } from 'src/users/users.service';
import { UserDto } from 'src/users/dto/users.dto';
import { UserDetails } from 'src/users/UserDetails';
import { forwardRef, Inject } from '@nestjs/common';
import { User } from 'src/users/models/users.models';



@Injectable()
export class DepartementService {
    constructor(
      @InjectModel('Departement') private readonly DepartementModel: Model<DepartementDocument>  ,   @Inject(forwardRef(() => UsersService)) 
       private readonly usersService: UsersService,


     ) {}


     async create(NomDepartement: string, EmailUser: string): Promise<DepartementDocument> {
//       const user: User = await this.usersService.findByEmail(EmailUser);
//   console.log(user._id)
  
//   if (user.Role !== 'Manager') {
//     throw new Error('Seuls les utilisateurs ayant le rôle de Manager peuvent être ajoutés en tant que Manager de département.');
// }
      const newDepartement = new this.DepartementModel({
        NomDepartement,
        // Managers: user._id, // Assuming user._id is the field you want to use to reference the user
      });
  
      return newDepartement.save();
    }
    async findById(departementId: string): Promise<Departement> {
      return this.DepartementModel.findById(departementId).populate('Managers').exec();
    }

    async find() : Promise<Departement[]>{
        return this.DepartementModel.find().populate('Managers');
       }

       async findWithManagers(): Promise<Departement[]> {
        return this.DepartementModel.find().populate('Managers').exec();
      }
      async findWithManagersById(id: string): Promise<Departement | null> {
        return this.DepartementModel.findById(id).populate('Managers').exec();
    }
    
      async findDepartementById(id: string): Promise<DepartementDocument> {
        return this.DepartementModel.findById(id).exec();}
    
        async findDepartementByNom(NomDepartement: string): Promise<DepartementDocument| null> {
            try {
                return await this.DepartementModel.findOne({ NomDepartement:"Marketing" }).exec();
            } catch (error) {
                console.error("Error ", error);
                return null;
            }
        }          
        Delete(id: string) {
          return this.DepartementModel.deleteOne({ _id: id });
        }
        // async addManagerToDepartement(departementId: string, EmailUser: string ) {
        //   const departement = await this.DepartementModel.findById(departementId);
        //   const user: User = await this.usersService.findById1(EmailUser);
        
          
        //   if (user.Role !== 'Manager') {
        //     return 'Seuls les utilisateurs ayant le rôle de Manager peuvent être ajoutés en tant que Manager de département.'
        //     throw new Error('Seuls les utilisateurs ayant le rôle de Manager peuvent être ajoutés en tant que Manager de département.');
        //   }
        //           departement.Manager = user;
        
        //   // Sauvegarder les modifications
        //   await departement.save();
        
        //   // Retourner les données du département mis à jour
        //   return departement;
        // }


        async addManagerToDepartement(departementId: string, EmailUser: string ) {
          const departement = await this.DepartementModel.findById(departementId);
          const user: User = await this.usersService.findByEmail(EmailUser);
      console.log(user)
      if (!user) {
        return "Champ invalide, veuillez réessayer. (utilisateur inexistant)";
      }
          if (!departement) {
              throw new Error('Le département spécifié n\'existe pas.');
          }
      
          if (user.Role !== 'Manager') {
             return"Seuls les utilisateurs ayant le rôle de Manager peuvent être ajoutés en tant que Manager de département.";
          }
      
          // Vérifier si l'utilisateur est déjà un Manager du département
          if (departement.Managers.find(Manager => Manager._id.toString() === user._id.toString())) {
            return"Cet utilisateur est déjà un Manager de ce département."
          }
      
          departement.Managers.push(user);
          // Sauvegarder les modifications
          await departement.save();
      
          // Retourner les données du département mis à jour
          return "Manager ajouté avec succés";
      }

       // Fonction de suppression d'un Manager d'un département
    async removeManagerFromDepartement(departementId: string, EmailUser: string): Promise<any> {
      // Trouver le département par ID
      const departement = await this.DepartementModel.findById(departementId);
      if (!departement) {
          throw new NotFoundException('Le département spécifié n\'existe pas.');
      }

      // Trouver l'utilisateur par email
      const user: User = await this.usersService.findByEmail(EmailUser);
      console.log(user)
      if (user==null) {
          return'L\'utilisateur spécifié n\'existe pas.';
      }

      // Vérifier si l'utilisateur est un Manager du département
      const ManagerIndex = departement.Managers.findIndex(Manager => Manager._id.toString() === user._id.toString());
      if (ManagerIndex === -1) {
          return'Cet utilisateur n\'est pas un Manager de ce département.';
      }

      // Supprimer l'utilisateur de la liste des Managers
      departement.Managers.splice(ManagerIndex, 1);
      
   await departement.save();

      return 'Suppression du Manager a été effectuée avec succés';
  }

  async deleteDepartement(departementId: string): Promise<void> {
    const result = await this.DepartementModel.deleteOne({departementId}).exec();

}

async findbynom(NomDepartement: string) {
  return  this.DepartementModel.findOne({NomDepartement}).exec()}



  
  async getDepartmentByName(NomDepartement: string): Promise<DepartementDocument> {
    return this.DepartementModel.findOne({ NomDepartement}).exec();
  }

  

  
      }       
      
      

    