import { Injectable, NotFoundException } from '@nestjs/common';
import { Model } from 'mongoose';
import { Solde, SoldeDocument } from './Models/solde.model';
import { InjectModel } from '@nestjs/mongoose';
import { SoldeDto } from './dto/Solde.dto';
import { UsersService } from 'src/users/users.service';
import { PresenceService } from 'src/presence/presence.service';
import { ExistUserDto } from 'src/users/dto/exisituser.dto';
import { PresenceDto } from 'src/presence/dto/Presence.dto';
import { Cron } from '@nestjs/schedule';
import { User, UserDocument } from 'src/users/models/users.models';
import { PresenceDocument } from 'src/presence/models/presence.model';
import {UserDto} from'src/users/dto/users.dto';
import { NotificationsService } from 'src/notifications/notifications.service';
@Injectable()
export class SoldeService {
  constructor(
    private readonly userService: UsersService,
    private readonly presenceService: PresenceService,
    private readonly NotificationsService: NotificationsService,

    @InjectModel('Solde') private readonly SoldeModel: Model<Solde>

  ) {}
  async createSolde(Solde: number, Annee: Date, Email: string): Promise<{ message: string, data?: SoldeDto }> {
    try {
        // Trouvez l'utilisateur par email
        const user: UserDocument = await this.userService.findByEmail(Email);
        if (!user) {
            return { message: "Utilisateur non trouvé." };
        }

        // Mettez à jour l'email
        Email = user.Email;

        // Appelez le service de présence pour créer une nouvelle présence si elle n'existe pas déjà
        const presence: PresenceDocument = await this.presenceService.createIfNotExists(Email, new Date(), 0);

        // Créez le solde avec l'ID de la présence trouvée ou nouvellement créée
        const SoldeEmploye = new this.SoldeModel({
            Solde,
            Annee,
            User: user.Email,
            Presence: presence._id
        });

        // Sauvegardez le solde
        const savedSolde = await SoldeEmploye.save();

        return { message: "Le compte a été créé avec succès.", data: savedSolde };
    } catch (error) {
        console.error("Erreur lors de la création du solde:", error);
        return { message: "Une erreur est survenue." };
    }
}

//   async calculerEtMettreAJourSolde(User: string ,IdPresence:string) {
//     // Récupération des présences pour un utilisateur spécifique
//     const presence: PresenceDocument = await this.presenceService.findById1(IdPresence);
// console.log(presence+"flse")
//     // Création d'un ensemble pour stocker les IDs des présences déjà traitées
//     const presenceIdsSet = new Set<number>();

//     // Parcours des présences
  
//         const {  Mois, NombrePresence } = presence;

//         // Vérification si cette présence a déjà été traitée
//         if (!presenceIdsSet.has(NombrePresence as number)) {
//             // Récupération de l'année à partir de la date de la présence
//             const Annee = new Date(Mois).getFullYear();
// console.log(presenceIdsSet)
//             // Recherche du solde de l'utilisateur
//             const soldeUser = await this.SoldeModel.findOne({ User }).exec();
//             console.log( User)

//             // Mise à jour du solde de l'utilisateur
//             if (soldeUser) {
//               console.log('f')

//                 soldeUser.Solde = (soldeUser.Solde as number) + (NombrePresence as number * 0.0583);
//                 await soldeUser.save();
//             } 

//             // Ajouter l'ID de la présence à l'ensemble pour indiquer qu'elle a été traitée
//             presenceIdsSet.add(NombrePresence as number);
//         }}
    

async calculerEtMettreAJourSolde(User: string) {
  // Récupérer les présences pour un utilisateur spécifique, triées par ordre décroissant de date
  const presences = await this.presenceService.findPresencesByUser(User);
  const USER = await this.userService.findByEmail(User);

  // Variable pour suivre si la mise à jour a été effectuée avec succès
  let miseAJourEffectuee = false;

  // Parcourir les présences pour trouver celle qui n'a pas été traitée
  for (const presence of presences) {
    const IdPresence = presence._id;
    
    // Vérification si l'ID de la présence est déjà utilisé (si elle a déjà été traitée)
    const presenceAlreadyProcessed = await this.presenceService.isPresenceProcessed(IdPresence);

    if (!presenceAlreadyProcessed) {
      // Mise à jour du solde de l'utilisateur avec les informations de la présence
      const { Mois, NombrePresence } = presence;
      const Annee = new Date(Mois).getFullYear();

      // Recherche du solde de l'utilisateur
      const soldesUtilisateur = await this.SoldeModel.find({ User }).exec();

        soldesUtilisateur.sort((a, b) => {
            const dateA = new Date(a.Annee).getTime();
            const dateB = new Date(b.Annee).getTime();
            return dateB - dateA;
        });

        // Sélectionner le solde le plus récent
        const soldeUser = soldesUtilisateur[0];
      if (soldeUser) {
        // Mise à jour du solde de l'utilisateur
        soldeUser.Solde = (soldeUser.Solde as number) + (NombrePresence as number * 0.0583);
        await soldeUser.save();

        await this.presenceService.markPresenceAsProcessed(IdPresence);
        const notificationData = {
          receiver: USER,
          sender: "",
          contenu: `Votre Solde a été mis à jour. Nouveau solde:${soldeUser.Solde}J.`,
          TypeNotif: 'solde mis à jour',
        };
        
        await this.NotificationsService.createNotification(notificationData);
        
        // Indiquer que la mise à jour a été effectuée avec succès
        miseAJourEffectuee = true;
        break;
      }
    }
  }

  // Retourner le message approprié en fonction du statut de la mise à jour
  if (miseAJourEffectuee) {
    return 'Mise à jour du solde a été effectuée avec succès.';
  } else {
    return 'La mise à jour du solde a déjà été effectuée.';
  }
}


  
  
 async findById(id: string): Promise<Solde> {

   const Solde = await this.SoldeModel
   .findById(id).populate('User') .exec();
      
 if (!Solde) return null;

 return Solde;}


 async findSoldeByUserId(userId: string): Promise<SoldeDto | null> {
    const solde = await this.SoldeModel.findOne({ 'User._id': userId }).exec();
    return solde;
  }


  @Cron('0 0 1 1 * *') // Cron pour exécuter le 1er jour de chaque nouvelle année à minuit
  async createAnneeSuivante(
    IdPresence: string,
    UserEmail: string
  ) {
    try {
      const maintenant = new Date();
      const anneeSuivante = maintenant.getFullYear()+1 ;
  
      const user : UserDocument = await this.userService.findByEmail(UserEmail);
      if (!user) {
        throw new Error('Utilisateur non trouvé');
      }
  
      const Presence: PresenceDocument= await this.presenceService.findById1(IdPresence);
      if (!Presence) {
        throw new Error('Présence non trouvée');
      }
  
      const nouveauSolde = new this.SoldeModel({
        Annee: anneeSuivante,
        Solde: 0,
        User: user._id,
        Presence: Presence._id
      });
      await nouveauSolde.save();
  
      // Log success message or perform any additional actions if needed
      console.log('Nouveau solde créé avec succès.');
    } catch (error) {
      // Handle errors
      console.error('Erreur lors de la création du nouveau solde:', error.message);
      // You can throw the error further if needed
      throw error;
    }
  }
  async getSoldeByUserId(userId: string): Promise<Solde[] | null> {
    try {
      return await this.SoldeModel.find({ User: userId }).exec(); // Await the query result
    } catch (error) {
      console.error('Error fetching solde by userId:', error.message);
      throw error;
    }
  }
  
   async getSoldeByUserIdAndYear(userId: string, year: number): Promise<Solde[] | null> {
    try {
      return await this.SoldeModel.find({ User: userId, Annee: year }).exec(); // Await the query result
    } catch (error) {
      console.error('Error fetching solde by userId and year:', error.message);
      throw error;
    }
  }




  async getallSolde(): Promise<Solde[] > {
    try {
      return await this.SoldeModel.find().exec(); 
    } catch (error) {
      console.error('Error fetching solde :', error.message);
      throw error;
    }
  }

  
  // async soustraireJoursConges(User: string, joursConges: number): Promise<number> {
  //   const dernierSolde = await this.findDernierSoldeByEmail(User);
  
  //   if (!dernierSolde || dernierSolde.length === 0) {
  //     throw new Error('Solde non trouvé ou vide.');
  //   }
  
  //   const deuxAnsAvant = new Date();
  //   deuxAnsAvant.setFullYear(deuxAnsAvant.getFullYear() - 2);
  
  //   // On filtre les soldes qui sont dans la période de deux ans
  //   const soldesRecents = dernierSolde.filter(solde => solde.Annee >= deuxAnsAvant);
  
  //   if (soldesRecents.length === 0) {
  //     throw new Error('Aucun solde récent trouvé.');
  //   }
  
  //   // On trie les soldes récents par ordre croissant de date (plus ancien en premier)
  //   soldesRecents.sort((a, b) => a.Annee.getTime() - b.Annee.getTime());
  
  //   // On prend le premier (le plus ancien) solde récent
  //   const soldeAUtiliser = soldesRecents[0];
  
  //   // Vérification de la disponibilité du solde
  //   if ((soldeAUtiliser.Solde as number) < joursConges) {
  //     throw new Error("Votre solde n'est pas suffisant pour cette demande.");
  //   }
  
  //   // Soustraction des jours de congé du solde choisi
  //   const nouveauSolde = (soldeAUtiliser.Solde as number) - joursConges;
  
  //   // Mettre à jour le solde dans la base de données
  //   soldeAUtiliser.Solde = nouveauSolde;
  //   await soldeAUtiliser.save();
  
  //   return nouveauSolde;
  // }
  
  // private async findDernierSoldeByEmail(User: string): Promise<SoldeDocument[]> {
  //   const soldeUtilisateur = await this.SoldeModel
  //     .find({ User: User })
  //     .sort({ Annee: -1 }) // Trie par ordre décroissant de date (plus récent en premier)
  //     .exec();

  //   return soldeUtilisateur || [];
  // }
// /++++++++++++
//   async soustraireJoursConges(User: string, joursConges: number): Promise<number> {
//     const dernierSolde = await this.findDernierSoldeByEmail(User);

//     if (!dernierSolde || dernierSolde.length === 0) {
//         throw new Error('Solde non trouvé ou vide.');
//     }

//     const deuxAnsAvant = new Date();
//     deuxAnsAvant.setFullYear(deuxAnsAvant.getFullYear() - 2);

//     // On filtre les soldes qui sont dans la période de deux ans
//     const soldesRecents = dernierSolde.filter(solde => solde.Annee >= deuxAnsAvant);

//     if (soldesRecents.length === 0) {
//         throw new Error('Aucun solde récent trouvé.');
//     }

//     // On trie les soldes récents par ordre croissant de date (plus ancien en premier)
//     soldesRecents.sort((a, b) => a.Annee.getTime() - b.Annee.getTime());

//     // On initialise le solde à utiliser avec le premier solde récent
//     let soldeAUtiliser = soldesRecents[0];

//     // Vérification si le solde du premier solde des deux dernières années est nul
//     if (soldeAUtiliser.Solde === 0) {
//         // Recherche du premier solde non nul parmi les soldes récents
//         for (const solde of soldesRecents) {
//             if (solde.Solde !== 0) {
//                 soldeAUtiliser = solde;
//                 break;
//             }
//         }
//     }

//     // Vérification de la disponibilité du solde
//     if ((soldeAUtiliser.Solde as number) < joursConges) {
//         throw new Error("Votre solde n'est pas suffisant pour cette demande.");
//     }

//     // Soustraction des jours de congé du solde choisi
//     const nouveauSolde = (soldeAUtiliser.Solde as number) - joursConges;

//     // Mettre à jour le solde dans la base de données
//     soldeAUtiliser.Solde = nouveauSolde;
//     await soldeAUtiliser.save();

//     return nouveauSolde;
// }


async soustraireJoursConges(User: string, joursConges: number): Promise<any> {
  const dernierSolde = await this.findDernierSoldeByEmail(User);

  if (!dernierSolde || dernierSolde.length === 0) {
      throw new Error('Solde non trouvé ou vide.');
  }

  const deuxAnsAvant = new Date();
  deuxAnsAvant.setFullYear(deuxAnsAvant.getFullYear() - 2);

  // On filtre les soldes qui sont dans la période de deux ans
  const soldesRecents = dernierSolde.filter(solde => solde.Annee >= deuxAnsAvant);

  if (soldesRecents.length === 0) {
      throw new Error('Aucun solde récent trouvé.');
  }

  // On trie les soldes récents par ordre croissant de date (plus ancien en premier)
  soldesRecents.sort((a, b) => a.Annee.getTime() - b.Annee.getTime());

  // Vérification de la disponibilité des jours de congé à soustraire dans les soldes récents
  let joursRestants = joursConges;
  for (let i = 0; i < soldesRecents.length; i++) {
      const soldeActuel = soldesRecents[i];

      // Vérification si le solde actuel est nul
      if (soldeActuel.Solde === 0) {
          continue; // Passer au solde suivant s'il est nul
      }

      // Soustraire les jours de congé disponibles dans ce solde
      const joursDansSoldeActuel = Math.min(soldeActuel.Solde as number, joursRestants);
      (soldeActuel.Solde as number)-= joursDansSoldeActuel;
      joursRestants -= joursDansSoldeActuel;

      // Si tous les jours de congé ont été soustraits, arrêter la boucle
      if (joursRestants === 0) {
          break;
      }
  }

  // Vérification si tous les jours de congé ont été soustraits
  if (joursRestants > 0) {
      throw new Error("Votre solde n'est pas suffisant pour cette demande.");
  }

  // Mettre à jour les soldes dans la base de données
  for (const solde of soldesRecents) {
      await solde.save();
  }

  return dernierSolde[dernierSolde.length - 1].Solde; // Retourner le solde restant du dernier relevé
}

private async findDernierSoldeByEmail(User: string): Promise<SoldeDocument[]> {
    const soldeUtilisateur = await this.SoldeModel
        .find({ User: User })
        .sort({ Annee: -1 }) // Trie par ordre décroissant de date (plus récent en premier)
        .exec();

    return soldeUtilisateur || [];
}

async deleteSoldeForUser(user: string, soldeId: string) {
  return await this.SoldeModel.findOneAndDelete({ User: user, _id: soldeId }).exec();
}

async updateSolde(soldeId: string, updateData: Partial<Solde>): Promise<Solde | null> {
  return await this.SoldeModel.findByIdAndUpdate(soldeId, updateData, { new: true }).exec();
}
}
