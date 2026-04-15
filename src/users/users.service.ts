import { Body, HttpException, HttpStatus, Inject, Injectable, NotFoundException, forwardRef } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserDto } from './dto/users.dto';
import { User, UserDocument } from './models/users.models';
import { UserDetails } from './UserDetails';
import { PhoneNumber } from 'twilio/lib/interfaces';
import { UserNumber } from './dto/PhoneNumber.dto';
import { promises } from 'dns';
import { randomBytes } from 'crypto';
import { Departement, DepartementDocument } from 'src/departement/models/Departement.model';
import { DepartementService } from 'src/departement/departement.service';
import DepartementDto from 'src/departement/departement.dto';
import { DemandeCongeService } from 'src/demande-conge/demande-conge.service';
import { CongeDto } from 'src/demande-conge/dto/Conge.dto';
import { ObjectId } from 'mongodb';
import { v4 as uuidv4 } from 'uuid';
import uploadFile from 'src/file';


@Injectable()
export class UsersService {

  constructor(
    private readonly departementService: DepartementService,

    @InjectModel('User') private readonly userModel: Model<UserDocument>,
  ) {}

  _getUserDetails(user: User): UserDetails {
    return {
      Nom: user.Nom,
      Role: user.Role,
      Email: user.Email,
      Prenom:user.Prenom,
      isActive:user.isActive,
      isVerified:user.isVerified,
      emailToken:user.emailToken


   /** PhoneNumber: user.PhoneNumber, */  


    };
  }

  async findByEmail(Email: string): Promise<UserDocument> {
    return this.userModel.findOne({ Email }).exec();
  }

  async findById1(id: string): Promise<User> {
    const user = await this.userModel.findById(id).populate('Departement').exec();
    if (!user) return null;
    return user;
  }

  async getUsersByDepartmentName(departmentName: string): Promise<User[]> {
    // Trouver le département par son nom
    const department = await this.departementService.getDepartmentByName(departmentName);
    const Departement: DepartementDocument = await this.departementService.getDepartmentByName(departmentName);

    if (!department) {
      return []; // Aucun département trouvé avec ce nom
    }
    // Trouver tous les utilisateurs dont le département a le nom spécifié
    const users = await this.userModel.find({ Departement: Departement._id}).exec();

    console.log('hiiiiiiiiiiiii' +users)
    return users;
  }

  // async findUsersByDepartment(departmentName: string): Promise<User[]> {
  //   try {
  //     // Recherche des utilisateurs appartenant au département spécifié
  //     const users = await this.userModel.find({ "Departement.NomDepartement": departmentName }).exec();
  //     return users;
  //   } catch (error) {
  //     console.error('Erreur lors de la recherche des utilisateurs par département:', error.message);
  //     throw error;
  //   }
  // }

  async findById(id: string): Promise<UserDocument> {

    const user = await this.userModel
      .findById(id).populate('Departement').exec();
      
    if (!user) return null;

    return user;}

  // Update1(id: string, body: UserDto) {
  //   return this.userModel.findByIdAndUpdate(
  //     { _id: id },
  //     { $set: body },
  //     { new: true },
  //   );
  // }
  // Update(Email: string, body: UserDto) {
  //   return this.userModel.findByIdAndUpdate(
  //     {Email:Email},
  //     { $set: body },
  //     { new: true },
  //   );
  // }

  async update1(Email: string, body: UserDto) {
    try {
      const updatedUser = await this.userModel.findOneAndUpdate({ Email: Email }, { $set: body }, { new: true });
      return updatedUser;
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l utilisateur:', error);
      throw error;
    }
  }
//RESET PASSWORD
async saveResetToken(userId: string, resetToken: string): Promise<void> {
  // Save the reset token in the user document
  await this.userModel.findByIdAndUpdate(userId, { resetToken }).exec();
}


async generateResetToken(userId: string): Promise<string> {
  // Générer un token de réinitialisation avec uuid
  const resetToken = uuidv4();
  // Enregistrer le token de réinitialisation dans la base de données avec l'ID de l'utilisateur
  await this.userModel.findByIdAndUpdate(userId, { resetToken }).exec();
  return resetToken;
}

async findUserIdByResetToken(token: string): Promise<string | null> {
  const user = await this.userModel.findOne( {resetToken: token} ).exec();
  console.log(user)
  console.log(user);
  return user ? user._id.toString() : null;
}


async updatePassword(userId: string, newPassword: string): Promise<void> {
  // Update the user's password
  await this.userModel.findByIdAndUpdate(userId, { password: newPassword, resetToken: null }).exec();
}

 //...........
  Delete(Email: string) {
    return this.userModel.deleteOne({ Email: Email });
  }


  async create(
    Nom: string,
    Email: string,
    Role: string,
    password: string,
    Prenom: string, 
    Departement: string,
    emailToken: string, 
    // idConge:string,
  ): Promise<UserDocument> {
    const departement: Departement = await this.departementService.getDepartmentByName(Departement);
    console.log(Departement)
    // const Conge: CongeDto = await this.DemandeCongeService.findById(idConge);

    const newUser = new this.userModel({
      Nom,
      Email,
      Prenom,
      Role,
      password,
      Departement:departement,
      emailToken,
      // Conge
    });
    return newUser.save();
  }






  async find() : Promise<User[]>{
    return this.userModel.find().populate('Departement');
   }



   Update1(id: string, body: UserDto) {
    return this.userModel.findByIdAndUpdate(
      { _id: id },
      { $set: body },
      { new: true },
    );
  }
  async Update222(_id: string, body: Partial<UserDto>) {
    // Recherchez l'identifiant ObjectId du département correspondant au nom donné
    console.log(body.Departement)

    const Departement = await this.departementService.getDepartmentByName(body.Departement.toString());
    // Si le département correspondant est trouvé, mettez à jour l'utilisateur avec son identifiant ObjectId
    if (Departement) {
      body.Departement = Departement._id; // Utilisez l'identifiant ObjectId du département
    }
  
    // Effectuez la mise à jour de l'utilisateur
    return this.userModel.findOneAndUpdate(
      { _id: _id }, // Utilisez Email comme filtre de recherche
      { $set: body }, // Utilisez $set pour mettre à jour uniquement les champs spécifiés dans body
      { new: true } // Option pour retourner le document mis à jour
    );
  }

  async update11(Email: string, body: UserDto) {
    try {
      const updatedUser = await this.userModel.findOneAndUpdate({ Email: Email }, { $set: body }, { new: true });
      return updatedUser;
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l utilisateur:', error);
      throw error;
    }
  }
  async getUserProfileWithDepartement(userId: string) {
    return this.userModel.findById(userId).populate('Departement');
  }
  
//PASSWORD:

async create1(body: any): Promise<UserDocument> {
  const newPassword = new this.userModel(body);
  return newPassword.save();
}

async findOne1(data: any): Promise<UserDocument | null> {
  return this.userModel.findOne(data).exec();
}

async findOne2(Phone: string): Promise<String | null> {
  try {
    const user = await this.userModel.findOne({ Phone }).exec();
    return Phone;
  } catch (error) {
    console.error('Error while fetching user:', error);
    throw error; // You might want to handle this error more gracefully based on your application's needs
  }
}
/** 
async findBynum(PhoneNumber: string): Promise<UserDocument> {
  return this.userModel.findOne({ PhoneNumber }).exec();
}*/

async blockUser(Email: string): Promise<void> {
  const user = await this.userModel.findOne({Email});

  if (!user) {
    throw new NotFoundException('Utilisateur non trouvé');
  }

  user.isActive = false;
  await user.save();
}

async UnblockUser(Email: string): Promise<void> {
  const user = await this.userModel.findOne({Email});
  if (!user) {
    throw new NotFoundException('Utilisateur non trouvé');
  }

  user.isActive = true;
  await user.save();
}




// async verifyEmail(token: string, Email: string): Promise<boolean> {
//   const emailVerification = await this.userModel.findOne({  Email });

//   if (emailVerification && emailVerification.emailToken) {
//       if (token === emailVerification.emailToken) {
//           const user = await this.userModel.findOneAndUpdate(
//               { Email: emailVerification.Email },
//               { $set: { isVerified: true } },
//               { new: true }
//           );

//           if (user) {
//               return true;
//           }
//       }
//   }

//   return false;
// }



//     async createEmailToken(email: string): Promise<boolean> {
//       try {
//         // Find an existing user by email
//         const existingUser = await this.userModel.findOne({ Email: email }).exec();
    
//         // Check if the user exists
//         if (existingUser) {
//           // Check if an email token was sent recently (within the last 15 minutes)
//           if (
//             existingUser.timestamp &&
//             (Date.now() - existingUser.timestamp.getTime()) / 60000 < 15
//           ) {
//             throw new HttpException('LOGIN.EMAIL_SENT_RECENTLY', HttpStatus.INTERNAL_SERVER_ERROR);
//           }
  
//             existingUser.emailToken= (Math.floor(Math.random() * (9000000)) + 1000000).toString(), 

//             existingUser.timestamp= new Date(),
//                     await existingUser.save();
    
//           return true;
//         } else {
//           // If the user doesn't exist, create a new user with the email and timestamp
//           const newUser = new this.userModel({
//             Email: email,
//             timestamp: new Date(),
//           });
//           await newUser.save();
    
//           return true;
//         }
//       } catch (error) {
//         // Handle any errors that may occur during the email token creation process
//         throw new HttpException('Error creating email token', HttpStatus.INTERNAL_SERVER_ERROR);
//       }
//     }
    


async getUserByToken(token: string): Promise<User | null> {
  // Implement your logic to retrieve the user by token from the database
  // This might involve querying your database using the provided token
  const user = await this.userModel.findOne({ confirmationToken: token });
  return user;
}

async confirmUserAccount(Email: string): Promise<void> {

  const user = await this.userModel.findOne({ Email }).exec();
  if (!user) {
      throw new NotFoundException('User not found');
  }
  user.isVerified = true;
  await user.save();
}

async getDepartmentManagerForUser(userId: string): Promise<Departement> {
  try {
    // Récupérer l'utilisateur avec son département
    const user = await this.userModel.findById(userId).populate('Departement').exec();

    if (!user) {
      throw new Error("Utilisateur non trouvé");
    }

    // Accéder au département de l'utilisateur
    const department = user.Departement;

    if (!department) {
      throw new Error("Département non trouvé pour l'utilisateur");
    }

    // Vérifier si le département a des Managers
    if (!department.Managers || department.Managers.length === 0) {
      throw new Error("Aucun gestionnaire trouvé pour le département");
    }

    return department;
  } catch (error) {
    console.error("Erreur lors de la récupération du Manager du département :", error);
    throw error;
  }
}

async getUsersByRole(role: string | string[]): Promise<UserDocument[]> {
  try {
    let query = {};

    // Si role est une chaîne, nous recherchons un seul rôle
    if (typeof role === "string") {
      query = { Role: role };
    } else if (Array.isArray(role)) {
      // Si role est un tableau, nous recherchons plusieurs rôles
      query = { Role: { $in: role } };
    }

    const users = await this.userModel.find(query).exec();
    return users;
  } catch (error) {
    console.error('Error fetching users by role:', error);
    throw new HttpException('Failed to fetch users by role', HttpStatus.INTERNAL_SERVER_ERROR);
  }
}

async getUsersInSameDepartment(ManagerId: string): Promise<string[]> {
  const Manager = await this.userModel
    .findById(ManagerId)
    .populate('Departement');
console.log(Manager.Departement)
  if (!Manager || !Manager.Departement) {
    throw new Error('Manager not found or not associated with a department');
  }

  const department = await this.departementService.findById(Manager.Departement._id)
    
    
  if (!department) {
    throw new Error('Department not found');
  }

  // Extract user IDs from the Managers array
  const ManagerIds = department.Managers.map(Manager => Manager._id.toString());

  // Find all users belonging to the same department as the Manager
  const usersInSameDepartment = await this.userModel.find({
    'Departement': Manager.Departement._id,
  });

  // Extract user IDs from the users in the same department
  const userIds = usersInSameDepartment.map(user => user._id.toString());

  // Merge Manager IDs and user IDs to get all users in the same department
  const allUserIds = [...ManagerIds, ...userIds];

  return allUserIds;
}
async updatePhoto(id: string, imageName: string ): Promise<User> {
  try {
    // Trouve l'utilisateur par ID
    const user = await this.userModel.findById(id).exec();
    
    // Vérifie si l'utilisateur existe
    if (!user) {
      throw new Error(`User with ID ${id} not found`);
    }

    // Met à jour l'image de l'utilisateur
    user.image = imageName;
    
    // Sauvegarde les modifications de l'utilisateur
    await user.save();
    
    // Renvoie l'utilisateur mis à jour
    return user;
  } catch (error) {
    console.error('Error updating photo:', error);
    throw error; // Relance l'erreur pour la gérer ailleurs si nécessaire
  }
}

}

