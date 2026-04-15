import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notification, NotificationModel } from './notification.model/notifications.model';
import { UsersService } from 'src/users/users.service';
import { UserDocument } from 'src/users/models/users.models';

@Injectable()
export class NotificationsService {
  constructor(@InjectModel('Notification') private readonly notificationModel: Model<Notification> , private userService : UsersService) {}

  async createNotification(notificationData: any): Promise<Notification> {
    const createdNotification = new this.notificationModel(notificationData);
    return createdNotification.save();
  }

  async getNotificationsByReceiver(receiver: string): Promise<Notification[]> {
    // Recherchez l'utilisateur correspondant à l'identifiant
    const user = await this.userService.findById(receiver);
    if (!user) {
        throw new Error(`Utilisateur avec l'ID ${receiver} introuvable.`);
    }

    // Recherchez les notifications où le champ `receiver` correspond à l'identifiant de l'utilisateur
    const notifications = await this.notificationModel
        .find({ receiver: user._id }).populate('receiver').exec();

    return notifications;
}


// async getNotificationsByReceiver(receiver: string): Promise<Notification[]> {
//   // Récupérer les notifications où le champ `receiver` correspond à l'email de l'utilisateur
//   const notifications = await this.notificationModel
//     .find({ receiver })
//     .exec();

  // Pour chaque notification, récupérer l'image de l'expéditeur et l'ajouter à la notification
  // for (const notification of notifications) {
  //   const user: UserDocument = await this.userService.findByEmail(notification.sender);

  //   notification.senderImage = user.image;
  // }

//   return notifications;
// }



// Fonction pour récupérer l'image de l'expéditeur
async findImageBySender(sender: string): Promise<string> {
  const user: UserDocument = await this.userService.findByEmail(sender);
  return user.image;
}


async deleteNotificationById(id: string): Promise<boolean> {
  // Suppression de la notification par identifiant
  const result = await NotificationModel.deleteOne({ _id: id }).exec();

  // Retourne true si la suppression a réussi, sinon false
  return true;
}

}
