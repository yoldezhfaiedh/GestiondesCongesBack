import { Controller, Get, Post, Body, Query, BadRequestException ,Request, UseGuards } from '@nestjs/common';
import { DatesService } from './dates.service';
import { Dates } from './model/dates.model';
import { AuthMiddleware } from 'src/auth/guards/user.guard';
import { AuthhGuard } from 'src/auth/guards/auth.guard';
import { CreateAppointmentDto } from './dates.dto';

@Controller('Dates')
export class DatesController {
  constructor(private readonly DatesService: DatesService) {}

//   // Endpoint pour obtenir les détails d'une date spécifique
//   @Get('/date-details')
//   async getDateDetails(@Query('date') date: Date) {
//     // Supposons que vous avez une méthode dans le service pour récupérer les détails de la date depuis votre base de données
//     const dateDetails = await this.DatesService.getDateDetails(date);
//     return { details: dateDetails };
//   }
// @UseGuards(AuthMiddleware )
// @Post('/marked-date')
// async saveSelectedDates(@Body() body: { Date: Date }, @Request() req: any): Promise<void> {
//     const userEmail = "yoldez.hfaiedh@esen.tn";
//     console.log(userEmail);
//     const { Date } = body;

//     try {
//         // Vérifier si `Date` est fournie
//         if (!Date) {
//             throw new BadRequestException('Date must be provided');
//         }

//         // Appeler la méthode pour enregistrer la seule date
//         await this.DatesService.saveSelectedDates(Date, userEmail);
//     } catch (error) {
//         console.error('Error saving selected date:', error);
//         throw error;
//     }
// }


// @Post('details')
// async getDetailsByDate(@Body() body: { date: Date }) {
//   const { date } = body;
//   const userDetails = await this.DatesService.getDetailsByDate(date);
//   return { userEmails: userDetails.map(user => user.userEmail) }; // Assuming userDetails has 'email' field
// }
  
  
//   @Get('/saved-dates')
//   async getSavedDates(): Promise<Dates[]> {
//     return this.DatesService.getSavedDates();
//   }
//   @Get('details')
//   async getDateDetails1(@Query('date') date: string): Promise<{ date: Date, userEmails: string}[]> {
//     const details = await this.DatesService.getDateDetailsUser(new Date(date));
//     return details;
//   }

@UseGuards(AuthMiddleware)
@Post('appointments')
async createAppointment(@Body() createAppointmentDto: CreateAppointmentDto , @Request() req:any) {
    const authenticatedUserId = req.user._id;
    const appointment = await this.DatesService.createAppointment(createAppointmentDto, authenticatedUserId);
    return { message: 'Rendez-vous ajouté avec succès', appointment };
}
  @Get('getappointments')
  async getAppointments() {
    return this.DatesService.getAppointments();
  }
}

