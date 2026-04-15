// app.service.ts

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Dates, DatesDocument } from './model/dates.model';
import { UsersService } from 'src/users/users.service';
import { UserDocument } from 'src/users/models/users.models';
import { UserDto } from 'src/users/dto/users.dto';
import { ExistUserDto } from 'src/users/dto/exisituser.dto';
import { CreateAppointmentDto } from './dates.dto';

@Injectable()
export class DatesService {
  constructor(      @InjectModel('Dates') private readonly DatesModel: Model<DatesDocument>,
  private readonly usersService: UsersService,

  ) {}

//   // Méthode pour récupérer les détails d'une date depuis la base de données
//   async getDateDetails(date: Date): Promise<any> {
//     // Supposons que vous avez une collection MongoDB appelée "date_details" avec un schéma correspondant
//     const dateDetails = await this.DatesModel.findOne({ date });
//     return dateDetails;
//   }

//   async saveSelectedDates(date: Date, userEmail: string): Promise<void> {
//     try {
//         await this.DatesModel.create({ date, userEmail });
//     } catch (error) {
//         console.error('Error saving selected date to database:', error);
//         throw error;
//     }
// }
// async getDetailsByDate(date: Date): Promise<DatesDocument[]> {
//   return this.DatesModel.find({ date }).exec();
// }

  
//   async getSavedDates(): Promise<Dates[]> {
//     try {
//       const savedDates = await this.DatesModel.find().exec();
//       return savedDates;
//     } catch (error) {
//       console.error('Error retrieving saved dates from database:', error);
//       throw error;
//     }
//   }
//   async getDateDetailsUser(date: Date): Promise<{ date: Date, userEmails: string }[]> {
//     // Recherchez dans la base de données pour récupérer les détails associés à la date donnée
//     const dates = await this.DatesModel.find({ date });
    
//     // Pour chaque date trouvée, récupérez les emails associés
//     const detailsWithUserEmails = await Promise.all(
//       dates.map(async (dateEntry) => {
//         const userEmails = dateEntry.userEmail;
//         return { date: dateEntry.date, userEmails };
//       })
//     );

//     return detailsWithUserEmails;
//   }


async createAppointment(createAppointmentDto: CreateAppointmentDto, authenticatedUserId: string): Promise<Dates> {
  const user = await this.usersService.findById(authenticatedUserId);
  console.log(user)

  const createdAppointment = new this.DatesModel({
      ...createAppointmentDto,
      User: user
  });
  

  return await createdAppointment.save();
}


  async getAppointments(): Promise<Dates[]> {
    return await this.DatesModel.find().populate('User').exec();
  }
}

