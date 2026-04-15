import { HttpException, HttpStatus, Inject, Injectable, NotFoundException, forwardRef } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Conge, CongeDocument } from './models/demande-conge.model';
import { Model } from 'mongoose';
import { CongeDetails } from './CongeDetails';
import { CongeDto } from './dto/Conge.dto';
import { TypeConge, TypeCongeDocument } from 'src/type-conge/models/TypeConge.model';
import { TypeCongeService } from 'src/type-conge/type-conge.service';
import { Statuts } from './statut.interface';
import { UserDocument } from 'src/users/models/users.models';
import { UsersService } from 'src/users/users.service';
import { Departement, DepartementDocument } from 'src/departement/models/Departement.model';
import { DepartementService } from 'src/departement/departement.service';
import DepartementDto from 'src/departement/departement.dto';
import { UserDto } from 'src/users/dto/users.dto';
import { NotificationsService } from 'src/notifications/notifications.service';
import { NodeMailerService } from 'src/mail/mail.service';
import uploadFile from 'src/file'
import { Express } from 'express';
import { string } from 'joi';
  import { SoldeService } from 'src/solde/solde.service';


      // const user = await this.usersService.findById1(conge.User._id.toString());
      // try{
      //     await this.SoldeService.soustraireJoursConges(user.Email, conge.NombreJours);
      //     console.log('validé')
      //   }catch(error) { console.log('erreur')}
@Injectable()
export class DemandeCongeService {
    constructor(
      private readonly typeCongeService: TypeCongeService,
      private readonly usersService: UsersService,
      private readonly NotificationsService: NotificationsService,
      private readonly NodeMailerService: NodeMailerService,
      private readonly SoldeService: SoldeService,
      private readonly DepartementService: DepartementService,


      @InjectModel('Conge') private readonly CongeModel: Model<CongeDocument>,
          // @InjectModel('TypeConge') private readonly TypeModel: Model<TypeCongeDocument>
      ) {}
      async create(
        file: Express.Multer.File, // Ajoutez le paramètre file ici

        NomDemande: string,
        Date_debut: Date,
        Date_fin: Date,
        statut: string,
        NombreJours: number,
        typeCongeNom: string,
        // Email: string,
        UserEmail: string,
        image:string
      ): Promise<CongeDocument> {
        try {
          const imageName = await uploadFile(file, 'conges');

          // Trouver le type de congé
          const typeConge: TypeCongeDocument = await this.typeCongeService.findTypeCongeById(typeCongeNom);
          // Trouver l'utilisateur
          const user: UserDocument = await this.usersService.findByEmail(UserEmail);
          // Obtenir le département de l'utilisateur
          const department = await this.usersService.getDepartmentManagerForUser(user._id.toString());
          console.log(user)

          // Créer une nouvelle demande de congé
          const newConge = new this.CongeModel({
              NomDemande,
              NombreJours,
              Date_debut,
              Date_fin,
              statut,
              User: user,
              TypeConge: typeConge._id,
              userEmail:user.Email,
          image: imageName // Assurez-vous que votre modèle a un champ "image" pour stocker l'URL

          });
  
          // Si l'utilisateur est un Manager, accepter la demande immédiatement
          if (user.Role === 'Manager') {
              newConge.statut = Statuts.ACCEPTE_EN_ATTENTE_DE_CONFIMRAION;
          }
        //   if (user.Role === 'Manager') {
        //     newConge.statut = Statuts.ACCEPTEE;
        // }
  
          // Sauvegarder la demande de congé
          const savedConge = await newConge.save();


          const departmentId = user.Departement._id; // Assuming user.Departement contains the department information

          // Retrieve the department along with its Managers
          const departmentWithManagers = await this.DepartementService.findWithManagersById(departmentId);
          
          // Extract Managers from the department object

          const Managers = departmentWithManagers ? departmentWithManagers.Managers : [];

  // Envoyer une notification à chaque Manager

  if(user.Role == "Employe"){
    for (const Manager of Managers) {
      const notificationData = {
                receiver: Manager,
                sender: user,
                contenu: `${user.Nom} ${user.Prenom} a soumis une demande de congé.`,
                TypeNotif: 'demande_conge',
              };
              console.log( 'hlo',Manager.Email)

              await this.NotificationsService.createNotification(notificationData);
      const User = user.Prenom +" "+user.Nom 
              // Envoyer l'email au gestionnaire
              await this.NodeMailerService.sendMailDepot({
                to: Manager.Email, // Email du Manager
                subject: 'Nouvelle Demande de Congé', // Sujet de l'e-mail
                senderEmail: user.Prenom +" "+ user.Nom,
                template: 'Content of the email template'
              });            }
      
            return savedConge;
          } else if (user.Role === "Manager") {
            const rhAndAdminUsers = await this.usersService.getUsersByRole(["Responsable Rh", "admin"]);
            const rhAndAdminEmails = rhAndAdminUsers.map(user => user.Email);

            for (const email of rhAndAdminEmails) {
              const rh = await this.usersService.findByEmail(email)
              const notificationData = {
                receiver: rh,
                sender: user,
                contenu: `Le Manager ${user.Nom}  ${user.Prenom} a soumis une demande de congé.`,
                TypeNotif: 'demande_conge',

              };
              await this.NotificationsService.createNotification(notificationData);
              const User = user.Prenom +""+user.Nom 

              await this.NodeMailerService.sendMailDepot({
                to: email, // Email du Manager
                subject: 'Nouvelle Demande de Congé', // Sujet de l'e-mail
                senderEmail: User , // Email de l'employé qui a soumis la demande
                template: 'Content of the email template'
              });              }
      
            return savedConge;
          } else if (user.Role === "Responsable Rh") {
            const adminUsers = await this.usersService.getUsersByRole("Admin");
            const adminEmails = adminUsers.map(user => user.Email);
      
            for (const email of adminEmails) {
              const admin = await this.usersService.findByEmail(email)

              const notificationData = {
                receiver: admin,
                sender: user.Prenom +" "+user.Nom,
                contenu: `Le responsable RH ${user.Email} a soumis une demande de congé.`,
                TypeNotif: 'demande_conge',

              };
              await this.NotificationsService.createNotification(notificationData);
              const User = user.Prenom +""+user.Nom 

              await this.NodeMailerService.sendMailDepot({
                to: admin.Email, // Email du Manager
                subject: 'Nouvelle Demande de Congé', // Sujet de l'e-mail
                senderEmail: User , // Email de l'employé qui a soumis la demande
                template: 'Content of the email template'
              });       
      
            }
      
            return savedConge;
          }
        } catch (error) {
          console.error('Error creating congé:', error);
          throw new HttpException('Failed to create congé', HttpStatus.INTERNAL_SERVER_ERROR);
        }
      }
      

      
      
     
       async findByNom(NomDemande: string): Promise<CongeDocument> {
         return this.CongeModel.findOne({ NomDemande }).exec();}

      // async findById(id: string): Promise<CongeDocument> {
      //   // const populatedConge = await this.CongeModel.findById(id).populate('TypeConge').exec();
 
      //   const Conge = await this.CongeModel
      //     .findById(id).populate('TypeConge').populate('User').exec();
          
      //   if (!Conge) return null;
    
      //   return Conge;}
      
      // async findById(id: string): Promise<CongeDetails> {
      //   const Conge = await this.CongeModel.findById(id).exec();
      //   if (!Conge) return null;
      //   return this._getCongeDetails(Conge);
      // }
    
      
    
     
    
      Update(id: string, body: CongeDto) {
        return this.CongeModel.findByIdAndUpdate(
          { _id: id },
          { $set: body },
          { new: true },
        );
      }

    
    
    async findOne(data: any) : Promise<Conge>{
      return this.CongeModel.findOne(data);
     }
     
      Delete(id: string) {
        return this.CongeModel.deleteOne({ _id: id });
      }
    
    
    
      async find(): Promise<Conge[]> {
        return this.CongeModel.find().populate({
          path: 'User', 
          select: 'Nom Prenom' 
        }).populate({
          path: 'TypeConge',
          select: 'Nom' 
        });
      }
      
//   //filtrage par statut:

// async findByStatutEnAttente(statuts: string[]): Promise<CongeDocument[]> {
//   return this.CongeModel.find({ statut: { $in: statuts } }).populate({
//     path: 'TypeConge',
//     select: 'Nom' // Sélectionnez le champ 'nom' du TypeConge
//   });
// }
async findByStatutEnAttente(statuts: string[]): Promise<CongeDocument[]> {
  return this.CongeModel.find({ statut: { $in: statuts } }).populate({
    path: 'User',
    select: 'Nom Prenom' 
  }).populate({
    path: 'TypeConge',
    select: 'Nom' 
  });
}

// async findByStatutEnCours(statuts: string[], ManagerId: string): Promise<Conge[]> {
//   const userIds = await this.usersService.getUsersInSameDepartment(ManagerId);
//   return this.CongeModel.find({ statut: { $in: statuts }, 'User': { $in: userIds } }).populate({
//     path: 'TypeConge',
//     select: 'Nom'
//   });
// }
async findByStatutEnCours(statuts: string[], ManagerId: string): Promise<Conge[]> {
  const userIds = await this.usersService.getUsersInSameDepartment(ManagerId);
  return this.CongeModel.find({ statut: { $in: statuts }, 'User': { $in: userIds } }).populate({
    path: 'User', // Chemin vers l'utilisateur
    select: 'Nom Prenom' // Sélectionnez les champs 'Nom' et 'Prenom'
  }).populate({
    path: 'TypeConge',
    select: 'Nom'
  });
}
//  //filtrage par date de fin :

//    async getCongesByDateFin(Date_fin: Date): Promise<Conge[]> {
//       return this.CongeModel.find({Date_fin }) }
   
//  //filtrage par date de debut :
//     async getCongesByDateDebut(Date_debut: Date): Promise<Conge[]> {
//       return this.CongeModel.find({Date_debut }) }
//     }


async findAll(page: number = 1, pageSize: number = 10): Promise<{ demandes: CongeDocument[], totalPages: number }> {
  const totalCount = await this.CongeModel.countDocuments();
  const totalPages = Math.ceil(totalCount / pageSize);
  const demandes = await this.CongeModel.find()
    .populate({
      path: 'User', // Chemin vers l'utilisateur
      select: 'Nom Prenom' // Sélectionnez les champs 'Nom' et 'Prenom' de l'utilisateur
    })
    .populate({
      path: 'TypeConge',
      select: 'Nom' // Sélectionnez le champ 'Nom' du TypeConge
    })
    .skip((page - 1) * pageSize)
    .limit(pageSize);
  return { demandes, totalPages };
}

//Annuler demande conge 
async AnnulerDemande(id: string): Promise<string> {
  const conge = await this.CongeModel.findById(id).exec();
  if (!conge) {
    throw new NotFoundException('Congé non trouvé');
  }
  conge.IsActive = false;
  conge.statut = "Annulée";
  const user = await this.usersService.findById1(conge.User._id.toString());

  const departmentId = user.Departement._id; // Assuming user.Departement contains the department information

  // Retrieve the department along with its Managers
  const departmentWithManagers = await this.DepartementService.findWithManagersById(departmentId);
  
  // Extract Managers from the department object
  const Managers = departmentWithManagers ? departmentWithManagers.Managers : [];

// Envoyer une notification à chaque Manager
for (const Manager of Managers) {
const notificationData = {
        receiver: Manager,
        sender: user,
        contenu: `L'utilisateur ${user.Nom} ${user.Prenom} a annulé sa demande de congé.`,
        TypeNotif: 'Annulation',
      };
      console.log( 'hlo',Manager.Email)

      await this.NotificationsService.createNotification(notificationData);
const User = user.Prenom +" "+user.Nom 
      // Envoyer l'email au gestionnaire
      await this.NodeMailerService.sendMailAnnulation({
        to: Manager.Email, // Email du Manager
        subject: 'Nouvelle Demande de Congé', // Sujet de l'e-mail
        senderEmail: user.Prenom +" "+ user.Nom,
        template: 'Content of the email template'
      });                }
  await conge.save();
  return 'Demande annulée.';
}

// si l employé a deposé une de demande de congé c est au Manager de traiter la demande
async accepterDemande(id: string , authenticatedUser:any ): Promise<string> {
  // Trouver la demande de congé par ID
  const conge = await this.CongeModel.findById(id);
const Manager  = await this.usersService.findById1(authenticatedUser._id)
console.log(Manager)
  if (!conge) {
    throw new Error(`Demande de congé ${id} introuvable.`);
  }

  // Vérifier si le statut de la demande est "En cours"
  if (conge.statut === Statuts.Encours) {
    // Mettre à jour le statut de la demande de congé
    conge.statut = Statuts.ACCEPTE_EN_ATTENTE_DE_CONFIMRAION;
    await conge.save();

    // Récupérer l'utilisateur qui a déposé la demande
    const user1 = await this.usersService.findById1(conge.User._id.toString());
    console.log(user1.Email);

    // Récupérer l'email du Responsable RH
    const responsableRhUsers = await this.usersService.getUsersByRole('Responsable Rh');
    const responsableRhEmail = responsableRhUsers.length > 0 ? responsableRhUsers[0].Email : null;
console.log(responsableRhUsers)

    // Notification pour l'utilisateur
    if (user1 && user1.Email) {
      const userNotification = {
        receiver: user1,
        sender: Manager, // modifier Manager conncectée
        contenu: 'Votre demande de congé a été acceptée et est en attente de confirmation.',
        TypeNotif: 'demande_conge_acceptee',

      };
      await this.NotificationsService.createNotification(userNotification);
      const User = user1.Prenom +" "+user1.Nom 

      await this.NodeMailerService.sendMailAcceptation({
        to: user1.Email, 
        subject: 'Demande de Congé Acceptée en Attente de Validation"', 
        senderEmail: user1.Prenom +" "+user1.Nom ,
        template: 'Content of the email template'
      });        }

    // Notification pour le Responsable RH  
    if (responsableRhEmail) { 
             console.log("existe" +responsableRhEmail);

      const rhNotification = {
        receiver: responsableRhEmail,
        sender:  Manager,
        contenu: 'Une demande de congé est en attente de votre confirmation.',
        TypeNotif: 'demande_conge_en_attente',
      };
      await this.NotificationsService.createNotification(rhNotification);
      const User = user1.Prenom +" "+user1.Nom 
try{
      await this.NodeMailerService.sendMailValidation({
        to: responsableRhEmail, // Email du Manager
        subject: 'Demande de Congé Acceptée en Attente de Validation"', 
        senderEmail: user1.Prenom +" "+ user1.Nom,
        template: 'Content of the email template'
      });    }catch {console.log("error")}    }

    // Retourner le statut mis à jour
    return conge.statut;
  } else {
    // Si le statut n'est pas "En cours", renvoyer une erreur
    throw new Error(`Impossible d'accepter la demande de congé ${id}. Le statut actuel est ${conge.statut}.`);
  }
}



async RefuserDemande(id: string  ,authenticatedUser:any ): Promise<string> {
  // Trouver la demande de congé par ID
  const conge = await this.CongeModel.findById(id);

  if (conge.statut = Statuts.Encours) {
      // Mettre à jour le statut de la demande de congé
      conge.statut = Statuts.REFUSE_EN_ATTENTE_DE_CONFIMRAION;
      await conge.save();

      // Récupérer l'utilisateur qui a déposé la demande
      const user1 = await this.usersService.findById1(conge.User._id.toString());
      const Manager = await this.usersService.findById1(authenticatedUser._id.toString())
console.log(user1)
      // Récupérer l'email du Responsable RH
      const responsableRhUsers = await this.usersService.getUsersByRole('Responsable Rh');
      const responsableRhEmail = responsableRhUsers.length > 0 ? responsableRhUsers[0].Email : null;

      // Créer et envoyer des notifications et des emails

      // Notification pour l'utilisateur
      if (user1 && user1.Email) {
        const userNotification = {
          receiver: user1,
          sender: Manager, // modifier
          contenu: 'Votre demande de congé a été refusée et est en attente de confirmation.',
          TypeNotif: 'demande_conge_refusée',
  
        };
        await this.NotificationsService.createNotification(userNotification);
        const User = user1.Prenom +""+user1.Nom 

        await this.NodeMailerService.sendMailRefus({
          to: user1.Email, // Email du Manager
          subject: 'Demande de Congé Refusée en Attente de Validation', 
          senderEmail: user1.Nom + " " +user1.Prenom , // Email de l'employé qui a soumis la demande
          template: 'Content of the email template'
        });        }      
  

      // Notification pour le Responsable RH
      if (responsableRhEmail) {
        const Rh = await this.usersService.findByEmail(responsableRhEmail) 
          const rhNotification = {
              receiver: Rh,
              sender: Manager, // Ou l'email de l'expéditeur approprié
              contenu: 'Une demande de congé est en attente de votre confirmation.',
              TypeNotif: 'demande_conge_en_attente',

          };
          const User = user1.Prenom +" "+user1.Nom 
          try{
                await this.NodeMailerService.sendMailValidation({
                  to: responsableRhEmail,
                  subject: 'Demande de Congé Acceptée en Attente de Validation"', 
                  senderEmail: Manager.Nom + " " + Manager.Prenom , // Email de l'employé qui a soumis la demande
                  template: 'Content of the email template'
                });    }catch {console.log("error")}    
      }

      // Retourner le statut mis à jour
      return conge.statut;
  } else {
      throw new Error(`Demande de congé ${id} introuvable.`);
  }
}



// // // si le Manager a deposé une de demande de congé c est au rh de traiter la demande
// // async accepterDemandeManger(id: string): Promise<string> {
// //   const conge = await this.CongeModel.findById(id);
// //   if (conge) {
// //     conge.statut = Statuts.ACCEPTEE
// //     conge.IsDecisionValid=true;
// //     await conge.save();
// //     // this.processdemande(conge);
// //     return conge.statut
// //   } else {
// //     throw new Error('Demande de congé ${id} introuvable.');
// //   }
// // }

// // async RefuserDemandeManager(id: string): Promise<string> {
// //   const conge = await this.CongeModel.findById(id);
// //   if (conge) {
// //     conge.statut = Statuts.REFUSEE
// //     conge.IsDecisionValid=true;
// //     await conge.save();
// //     // this.processdemande(conge);
// //     return conge.statut;
// //   } else {
// //     throw new Error('Demande de congé ${id} introuvable.');
// //   }
// // }

async validationDecision(id: string, authenticatedUser: any): Promise<string> {
  try {
    const conge = await this.CongeModel.findById(id);

    if (!conge) {
      throw new Error(`Demande de congé ${id} introuvable.`);
    }

    if (conge.statut === Statuts.ACCEPTE_EN_ATTENTE_DE_CONFIMRAION) {
      const user1 = await this.usersService.findById1(conge.User._id.toString());
      const Rh = await this.usersService.findById1(authenticatedUser._id.toString());

      try {
        // Vérifier le solde
       const soldeRestant = await this.SoldeService.soustraireJoursConges(user1.Email, conge.NombreJours);
       if (soldeRestant >= 0) {

        // Si le solde est suffisant, accepter la demande
        conge.IsDecisionValid = true;
        conge.statut = Statuts.ACCEPTEE;
        await conge.save();

        // Envoyer un email de confirmation
        await this.NodeMailerService.sendMailAcceptationF({
          to: user1.Email,
          subject: 'Demande de Congé Acceptée',
          senderEmail: user1.Prenom +" "+ user1.Nom,
          template: 'Content of the email template'
        });
      
        try {
          await this.NodeMailerService.sendMailSoustraction({
            to: user1.Email,
            subject: 'Réactualisation du solde.',
          senderEmail: user1.Nom +" " + user1.Prenom,
          solde: soldeRestant,
          joursDemande: conge.NombreJours,
          template: 'Content of the email template'
          });
          console.log("Email envoyé avec succès !");
        } catch (error) {
          console.error("Erreur lors de l'envoi de l'email :", error);
        }
      


        // Créer une notification pour l'utilisateur
        const userNotification = {
          receiver: user1,
          sender: Rh,
          contenu: 'Votre demande de congé a été acceptée.',
          TypeNotif: 'demande_conge_acceptée',
        };
        await this.NotificationsService.createNotification(userNotification);

        return `Décision  validée.`;
      }} catch (error) {
        // Si le solde est insuffisant, refuser la demande
        conge.IsDecisionValid = true;
        conge.statut = Statuts.REFUSEE;
        await conge.save();

        // Envoyer un email de refus
        await this.NodeMailerService.sendMailRefusF({
          to: user1.Email,
          subject: 'Demande de Congé Refusée',
          senderEmail: user1.Nom +" " + user1.Prenom,
          template: 'Content of the email template'
        });

        // Créer une notification pour l'utilisateur
        const userNotification = {
          receiver: user1,
          sender: Rh,
          contenu: 'Votre demande de congé a été refusée.',
          TypeNotif: 'demande_conge_refusée',
        };
        await this.NotificationsService.createNotification(userNotification);

        return `L'acceptation n'est pas prise en compte en raison d'un solde insuffisant.`;
      }
    } else if (conge.statut === Statuts.REFUSE_EN_ATTENTE_DE_CONFIMRAION) {
      conge.IsDecisionValid = true;
      conge.statut = Statuts.REFUSEE;
      await conge.save();
      const Rh= await this.usersService.findById1(authenticatedUser._id.toString())

    const user1 = await this.usersService.findById1(conge.User._id.toString());
    // Notification pour l'utilisateur
    if (user1 && user1.Email) {
      const userNotification = {
          receiver: user1,
          sender: Rh , // a modifer
          contenu: 'Votre demande de congé a été refusée .',
          TypeNotif: 'demande_conge_refusée',
      };
      await this.NotificationsService.createNotification(userNotification);
      const User = user1.Prenom +" "+user1.Nom 
      await this.NodeMailerService.sendMailRefusF({
        to: user1.Email ,
        subject: 'Demande de Congé Refusée ', 
        senderEmail: Rh.Email , 
        template: 'Content of the email template'
      });        }    

    } else {
      throw new Error(`Statut de demande de congé ${id} invalide.`);
    }

    return `Décision validée.`;
  } catch (error) {
    return error.message; // Renvoyer le message d'erreur
  }
}


async InvalidationDecision(id: string, justification: string, authenticatedUser: any): Promise<string> {
  try {
    const conge = await this.CongeModel.findById(id);

    if (!conge) {
      throw new Error(`Demande de congé ${id} introuvable.`);
    }

    if (conge.statut === Statuts.Encours) {
      throw new Error(`Impossible d'invalider la demande de congé ${id}.`);
    }

    if (conge.statut === Statuts.ACCEPTE_EN_ATTENTE_DE_CONFIMRAION) {
      conge.IsDecisionValid = true;
      conge.statut = Statuts.REFUSEE;
      conge.justification = justification;
      await conge.save();

      const user1 = await this.usersService.findById1(conge.User._id.toString());
      const Rh = await this.usersService.findById1(authenticatedUser._id.toString());
      // Notification pour l'utilisateur
      if (user1 && user1.Email) {
        const userNotification = {
          receiver: user1,
          senderEmail: user1.Prenom +" "+ user1.Nom,
          contenu: 'Votre demande de congé a été refusée.',
          TypeNotif: 'demande_conge_refusee',
        };
        await this.NotificationsService.createNotification(userNotification);
        const User = user1.Prenom + " " + user1.Nom;

        await this.NodeMailerService.sendMailRefusF({
          to: user1.Email,
          subject: 'Demande de Congé Refusée ',
          senderEmail: user1.Prenom +" "+ user1.Nom,
          template: 'Content of the email template'
        });
      }
    }

    else if (conge.statut === Statuts.REFUSE_EN_ATTENTE_DE_CONFIMRAION) {
      conge.IsDecisionValid = true;

      conge.justification = justification;

      const user1 = await this.usersService.findById1(conge.User._id.toString());
      const Rh = await this.usersService.findById1(authenticatedUser._id.toString());

      try {
        // Vérifier le solde
        const soldeRestant = await this.SoldeService.soustraireJoursConges(user1.Email, conge.NombreJours);
        if (soldeRestant >= 0) {

          // Si le solde est suffisant, accepter la demande
          conge.IsDecisionValid = true;
          conge.statut = Statuts.ACCEPTEE;
          await conge.save();

          // Envoyer un email de confirmation
          await this.NodeMailerService.sendMailAcceptationF({
            to: user1.Email,
            subject: 'Demande de Congé Acceptée',
            senderEmail: user1.Prenom +" "+ user1.Nom,
            template: 'Content of the email template'
          });
          await this.NodeMailerService.sendMailSoustraction({
            to: user1.Email,
            subject: 'Réactualisation du solde.',           
            senderEmail: user1.Prenom +" "+ user1.Nom,
            solde: soldeRestant,
            joursDemande: conge.NombreJours,
            template: 'Content of the email template'
          });


          // Créer une notification pour l'utilisateur
          const userNotification = {
            receiver: user1,
            sender: Rh,
            contenu: 'Votre demande de congé a été acceptée.',
            TypeNotif: 'demande_conge_acceptée',
          };
          await this.NotificationsService.createNotification(userNotification);

          return `La demande de congé est acceptée.`;
        }
      } catch (error) {
        // Si le solde est insuffisant, refuser la demande
        conge.IsDecisionValid = true;
        conge.statut = Statuts.REFUSEE;
        await conge.save();

        // Envoyer un email de refus
        await this.NodeMailerService.sendMailRefusF({
          to: user1.Email,
          subject: 'Demande de Congé Refusée',
          senderEmail: user1.Prenom +" "+ user1.Nom,
          template: 'Content of the email template'
        });

        // Créer une notification pour l'utilisateur
        const userNotification = {
          receiver: user1,
          sender: Rh,
          contenu: 'Votre demande de congé a été refusée.',
          TypeNotif: 'demande_conge_refusée',
        };
        await this.NotificationsService.createNotification(userNotification);

        return `L'acceptation n'est pas prise en compte en raison d'un solde insuffisant.`;
      }
    }
  } catch (error) {
    // Gérer les erreurs ici
  }
}


// async findManagerByUserId(Email:string): Promise<UserDocument | string> {
//   const user : UserDocument = await this.usersService.findByEmail(Email);
//   console.log(user )
//   if (!user|| !user.Departement || user.Departement.length === 0 ) {
//     return "falqe"; // Pas de département associé à l'utilisateur

//   }
//   console.log("hello" )

//   const NomDepartement = user.Departement[0].NomDepartement;
// ; // On suppose que l'utilisateur appartient à un seul département
//   const userDepartement: DepartementDto = await this.departementService.findDepartementByNom(NomDepartement);
//   if (!userDepartement) {
//     return null; // Département de l'utilisateur non trouvé

//   }

//   const ManagerEmail = userDepartement.Manager;

//   const Manager: UserDocument = await this.usersService.findById(ManagerEmail);

//   if (!Manager) {
//     return null; // Manager du département non trouvé
//   }

//   return Manager;
// }
// }
 


async findByUser(User: string): Promise<Conge[]> {
  return this.CongeModel
      .find({ User: User}) 
      .populate('User').populate('TypeConge').exec();
}

async getCongesByDateDebut(dateDebut: Date): Promise<Conge[]> {
  try {
    return await this.CongeModel.find({ Date_fin: dateDebut }).exec();
  } catch (error) {
    console.error('Erreur lors de la récupération des congés par date de fin:', error.message);
    throw error;
  }
}



async getCongesByDateFin(Date_fin: Date): Promise<Conge[]> {
  try {
    return await this.CongeModel.find({ Date_fin: Date_fin }).exec();
  } catch (error) {
    console.error('Erreur lors de la récupération des congés par date de fin:', error.message);
    throw error;
  }
}


async getCongesByStatut(statut: string): Promise<Conge[]> {
  try {
    return await this.CongeModel.find({ statut: statut }).populate({
      path: 'User', 
      select: 'Nom Prenom' 
    }).populate({
      path: 'TypeConge',
      select: 'Nom' 
    }).exec()
    } catch (error) {
    console.error('Erreur lors de la récupération des congés par date de fin:', error.message);
    throw error;
  }
}
async getCongesByNomDemande(NomDemande: string): Promise<Conge[]> {
  try {
    return await this.CongeModel.find({ NomDemande: NomDemande }).populate({
      path: 'User', 
      select: 'Nom Prenom' 
    }).populate({
      path: 'TypeConge',
      select: 'Nom' 
    }).exec()
    } catch (error) {
    console.error('Erreur lors de la récupération des congés par date de fin:', error.message);
    throw error;
  }
}
async getCongesByType(typeConge: string): Promise<Conge[]> {
  try {
    const typeConge1: TypeCongeDocument = await this.typeCongeService.findTypeCongeByNom(typeConge);

    return await this.CongeModel.find({typeConge: typeConge1}).populate({
      path: 'User', 
      select: 'Nom Prenom' 
    }).populate({
      path: 'TypeConge',
      select: 'Nom' 
    }).exec()
    } catch (error) {
    console.error('Erreur lors de la récupération des congés par date de fin:', error.message);
    throw error;
  }
}
async getCongesByManager(): Promise<Conge[]> {
  try {
    // Récupérer tous les utilisateurs
    const users = await this.usersService.find();
    // Initialiser un tableau pour stocker tous les congés
    const allConges: Conge[] = [];
    
    // Parcourir tous les utilisateurs
    for (const user of users) {
      // Récupérer le département de l'utilisateur
      const departement = user.Departement;

      // Vérifier si le département et les Managers existent
      if (departement && departement.Managers) {
        // Parcourir tous les Managers du département
        for (const ManagerId of departement.Managers) {

          if (ManagerId.toString() === user._id.toString()) {
            // Récupérer les congés de l'utilisateur
            const usersInManagersDepartment = await this.usersService.getUsersByDepartmentName(departement.NomDepartement );
console.log("usersssss" +usersInManagersDepartment)
            // Parcourir les utilisateurs du département du Manager
            for (const userInDepartment of usersInManagersDepartment) {
              // Récupérer les congés de l'utilisateur
              console.log('ouii' + userInDepartment)
              const conges = await this.CongeModel.find({ userEmail: userInDepartment.Email }).populate({
                path: 'User', 
                select: 'Nom Prenom' 
              }).populate({
                path: 'TypeConge',
                select: 'Nom' 
              }).exec();
              console.log()
              // Ajouter les congés trouvés au tableau global
              allConges.push(...conges);
                           
            // Sortir de la boucle des Managers si le Manager est trouvé
          }
        }
      }
    }}
    return allConges;
  } catch (error) {
    console.error('Erreur lors de la récupération des congés par Manager:', error.message);
    throw error;
  }
}


async getCongesByStatutandUser(statut: string, User: string): Promise<Conge[]> {
  try {
    return await this.CongeModel.find({ statut: statut, User: User }).exec();
  } catch (error) {
    console.error('Erreur lors de la récupération des congés par statut et utilisateur:', error.message);
    throw error;
  }
}




}



// async validationRefus(id: string): Promise<string> {
//   const conge = await this.CongeModel.findById(id);
  
//   if (!conge) {
//       return `Demande de congé ${id} introuvable.`;
//   }
//   if (conge.statut == Statuts.Encours) {
//     return `Impossible de valider la demande de congé ${id}.`;
    
//   } else if (conge.statut == Statuts.REFUSE_EN_ATTENTE_DE_CONFIMRAION) {
//     conge.IsDecisionValid = true;
//     conge.statut = Statuts.REFUSEE;
//     await conge.save();
//     return `Decision ${id} Validée.`;
//   } else {
//     return `Statut de demande de congé ${id} invalide.`;
//   }
// }
//invalidation
// async InvalidationDemande(id: string, justification:string): Promise<string> {
//   const conge = await this.CongeModel.findById(id);
  
//   if (!conge) {
//       return `Demande de congé ${id} introuvable.`;
//   }
  
//   if (conge.statut == Statuts.Encours) {
//       return `Impossible de valider la demande de congé ${id}.`;
//   }
//   else if
//  (conge.statut == Statuts.ACCEPTE_EN_ATTENTE_DE_CONFIMRAION) {
//   conge.IsDecisionValid=true;
//   conge.statut = Statuts.REFUSEE
//   conge.justification=justification
//   await conge.save();

//   return `Decision ${id} Invalide.`;}
//   else {
//     return `Statut de demande de congé ${id} invalide.`;
//   }
// }
