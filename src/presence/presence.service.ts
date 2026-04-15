import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Presence, PresenceDocument } from './models/presence.model';
import { UserDto } from 'src/users/dto/users.dto';
import { UsersService } from 'src/users/users.service';
import { PresenceDto } from './dto/Presence.dto';
import { User, UserDocument } from 'src/users/models/users.models';
import { NotificationsService } from 'src/notifications/notifications.service';
@Injectable()
export class PresenceService {    

    constructor( private readonly userService: UsersService , @InjectModel('Presence') private readonly PresenceModel: Model<Presence>     ,private readonly NotificationsService: NotificationsService,
  ) {}

 
  async create(
    NombrePresence: Number,
    Mois: Date,
    EmailUser: string // Ajout de EmailUser comme paramètre
  ): Promise<PresenceDto> {
    const User: UserDocument = await this.userService.findByEmail(EmailUser);
    console.log(User);
  
    const PresenceEmploye = new this.PresenceModel({
      NombrePresence,
      Mois,
      User: User.Email,
    });
      const notificationData = {
      receiver: User,
      sender: "",
      contenu: `Votre solde de présences pour le mois de ${Mois} est de ${NombrePresence} présences.`,
      TypeNotif: 'mise à jour du solde de présences',
    };
  
    await this.NotificationsService.createNotification(notificationData);
    return PresenceEmploye.save();
  }
  
    async createIfNotExists(Email: string, mois: Date, nombrePresence: number): Promise<PresenceDocument> {
      // Recherchez la présence existante pour l'utilisateur et le mois spécifié
      const existingPresence: PresenceDocument = await this.PresenceModel.findOne({ Email: Email, Mois: mois });
  
      // Si une présence existe déjà, retournez-la
      if (existingPresence) {
          return existingPresence;
      }
  
      // Sinon, créez une nouvelle présence
      const newPresence = new this.PresenceModel({
          NombrePresence: nombrePresence,
          Mois: mois,
          User: Email
      });
  
      // Enregistrez la nouvelle présence dans la base de données
      const savedPresence = await newPresence.save();
  
      return savedPresence;
  }
  

    async findById1(id: string): Promise<PresenceDocument> {
   const Presence = await this.PresenceModel.findById(id).exec();
   if (!Presence) return null;
   return Presence;
   }
   async find() : Promise<Presence[]>{
    return this.PresenceModel.find();
   }

   async findById(id: string): Promise<PresenceDto> {

    const Presence = await this.PresenceModel
      .findById(id).populate('User') .exec();
      
    if (!Presence) return null;

    return Presence;}

    async findByUser(user: string): Promise<Presence[]> {
      try {
        // Utilisez le modèle de schéma pour trouver les présences par utilisateur
        const presences = await this.PresenceModel.find({ User: user }).exec();
        return presences;
      } catch (error) {
        console.error('Erreur lors de la récupération des données:', error);
        throw error;
      }
    }
  private getDaysInMonth(month: number, year: number): number {
    return new Date(year, month, 0).getDate();
  }
  
  async findPresencesByUser(User: string): Promise<PresenceDocument[]> {
    // Recherchez les présences par ID utilisateur dans la base de données
    return this.PresenceModel.find({ User: User }).exec();
  }
  async findPresencesForUserMonth(user: User, month: number, year: number): Promise<PresenceDocument[]> {
    const startDate = new Date(year, month - 1, 1); // Début du mois
    const endDate = new Date(year, month - 1, this.getDaysInMonth(month, year)); // Fin du mois

    return this.PresenceModel
      .find({ User: user._id, Mois: { $gte: startDate, $lte: endDate } })
      .exec();
  }

  // Marquer l'ID de la présence comme utilisé
async markPresenceAsProcessed(IdPresence: string): Promise<void> {
  try {
      // Mettre à jour la présence dans la base de données pour marquer cette présence comme utilisée
      await this.PresenceModel.findByIdAndUpdate(IdPresence, { processed: true }).exec();
  } catch (error) {
      // Gérer les erreurs
      console.error("Erreur lors du marquage de l'ID de la présence comme utilisé :", error);
      throw error;
  }
}

// Vérifier si l'ID de la présence est déjà utilisé
async isPresenceProcessed(IdPresence: string): Promise<boolean> {
  try {
      // Rechercher la présence dans la base de données
      const presence = await this.PresenceModel.findById(IdPresence).exec();

      // Vérifier si la présence existe et si elle est marquée comme utilisée
      return presence?.processed || false;
  } catch (error) {
      // Gérer les erreurs
      console.error("Erreur lors de la vérification si l'ID de la présence est déjà utilisé :", error);
      throw error;
  }
}

async deletePresenceForUser(user: string, PresenceId: string) {
  return await this.PresenceModel.findOneAndDelete({ User: user, _id: PresenceId }).exec();
}
  

async updatePresence(presenceId: string, updateData: Partial<Presence>): Promise<Presence | null> {
  return await this.PresenceModel.findByIdAndUpdate(presenceId, updateData, { new: true }).exec();
}
  }
    

  
