import { Controller, Delete, Get, Param, Request, UseGuards } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { AuthhGuard } from 'src/auth/guards/auth.guard';
import { Notification } from './notification.model/notifications.model';
import { UsersService } from 'src/users/users.service';
import { AuthMiddleware } from 'src/auth/guards/user.guard';

@Controller('notifications')
export class NotificationController {
    constructor(private notificationService: NotificationsService , private UserService: UsersService) {}

    /**
     * Point de terminaison `GET` pour récupérer les notifications de l'utilisateur connecté.
     * @param req L'objet de requête HTTP qui contient les informations de l'utilisateur authentifié.
     * @returns Un tableau de notifications de l'utilisateur connecté.
     */
    @UseGuards(AuthMiddleware)
    @Get('notifs')
    async getUserNotifications(@Request() req: any): Promise<Notification[]> {
        try {
            const receiver = req.user._id;
            const notifications = await this.notificationService.getNotificationsByReceiver(receiver);
            if (notifications.length === 0) {
                console.log("Aucune notification trouvée pour l'utilisateur:", receiver);
            }
            return notifications;
        } catch (error) {
            console.error("Erreur lors de la récupération des notifications pour l'utilisateur:", error);
            throw error;
        }
    }

//   @UseGuards(AuthhGuard)
  @Delete(':id/delete')
  async deleteNotification(@Param('id') id: string): Promise<{ message: string }> {
    const result = await this.notificationService.deleteNotificationById(id);

    if (result) {
      return { message: 'Notification supprimée avec succès' };
    } else {
      return { message: 'Échec de la suppression de la notification' };
    }
  }
}
