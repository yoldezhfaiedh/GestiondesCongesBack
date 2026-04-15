import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ObjectId } from 'mongoose';
import { Messaging, MessagingDocument } from './messaging.schema';
import { CreateMessagingDto } from './dto/create-messaging.dto';
import { UpdateMessagingDto } from './dto/update-messaging.dto';
import { AddResponseDto } from './dto/add-response.dto';
import { Seen } from './notification.schema';
import {  User } from 'src/users/models/users.models';
import { send } from 'process';
import { NotificationsService } from 'src/notifications/notifications.service';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class MessagingService {
  constructor(
    @InjectModel(Messaging.name)
    private messagingModel: Model<MessagingDocument>,
    private notificationsService:NotificationsService,
    private usersService:UsersService
  ) {}



async create(
  createMessagingDto: CreateMessagingDto,
  sender: User,
): Promise<Messaging> {
  createMessagingDto.messages[0].sender = sender?._id.toString();
  createMessagingDto.users = [
    { user: sender?._id.toString(), status: Seen.seen },
    ...createMessagingDto.users,
  ];
  const userIds: string[] = createMessagingDto.users.map(user => user.user);
  const users: User[] = await Promise.all(userIds.map(userId => this.usersService.findById(userId)));

  const newMessaging = new this.messagingModel(createMessagingDto);
  const savedMessaging = await newMessaging.save();

  // Envoyer une notification à tous les utilisateurs
  await this.createNotification(users, sender);

  return savedMessaging;
}
async createNotification(users: User[], sender: User): Promise<void> {
  // Pour chaque utilisateur, créez une notification individuelle
  for (const user of users) {
    const notificationData = {
      receiver: user._id, // ID de l'utilisateur destinataire
      sender: sender,
      contenu: ` ${sender.Nom} ${sender.Prenom} vous invite à une discussion.`,
      TypeNotif: 'Vous êtes invité à une conversation',
    };

    // Appel du service de notifications pour créer la notification
    await this.notificationsService.createNotification(notificationData);
  }
}




  async findAll(
    page: number,
    perPage: number,
    user?: User,
    sentMessages: boolean = false
  ): Promise<{ messagingList: Messaging[]; total: number }> {
    const messangingQuery = user ? { users: { $elemMatch: { user: user._id } } } : {};
      const senderQuery = sentMessages ? { 'messages.sender' : user._id } : {};
    const skip = (page - 1) * perPage;
    const total = await this.messagingModel.countDocuments({
      ...messangingQuery,
      ...senderQuery
    });
    const messagingList = await this.messagingModel
      .find(messangingQuery,senderQuery)
      .select('_id object  users createdAt updatedAt')
      .populate([
        { path: 'users.user', select: 'Nom Prenom image  ' },
        { path: 'messages.sender', select: 'Nom Prenom image ' },
        { path: 'messages.description' },

      ])
      .skip(skip)
      .limit(perPage)
      .sort({createdAt : -1})
      .exec();
    return { messagingList, total };
  }

  
  async findById(id: string): Promise<Messaging | null> {
    const messaging = await this.messagingModel
      .findById(id)
      .populate([
        { path: 'users.user', select: 'Nom Prenom image  ' },
        { path: 'messages.sender', select: 'Nom Prenom image' },
      ])
      .exec();
    if (!messaging) {
      throw new NotFoundException('Messaging not found');
    }
    return messaging;
  }

  async update(
    id: string,
    updateMessagingDto: UpdateMessagingDto,
  ): Promise<Messaging | null> {
    const updatedMessaging = await this.messagingModel.findByIdAndUpdate(
      id,
      updateMessagingDto,
      { new: true },
    );
    return updatedMessaging;
  }

  async remove(id: string): Promise<Messaging | null> {
    const removedMessaging = await this.messagingModel.findByIdAndDelete(id);
    return removedMessaging;
  }

  async addResponse(
    id: string,
    addResponseDto: AddResponseDto,
    sender?: User,
    messaging?: Messaging,
  ): Promise<Messaging | null> {
    try {
      if (!sender || !sender._id) {
        throw new Error('Sender not found or missing ID');
      }
  
      const usersObject = messaging.users?.map((user) => ({
        user: user.user?._id,
        status: user.user?._id?.toString() === sender._id.toString() ? Seen.seen : Seen.unseen,
      }));
  
      addResponseDto.sender = sender._id.toString();
      const updatedMessaging = await this.messagingModel.findByIdAndUpdate(
        id,
        { $push: { messages: addResponseDto }, $set: { users: usersObject } },
        { new: true },
      );
  
      return updatedMessaging;
    } catch (error) {
      console.error("Error adding response:", error);
      return null;
    }
  }
  
}
