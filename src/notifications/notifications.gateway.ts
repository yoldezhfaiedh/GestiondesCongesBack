// notifications.gateway.ts
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway()
export class NotificationsGateway {
  @WebSocketServer() server: Server;

  sendNotificationToClient(notification: any) {
    this.server.emit('notification', notification);
  }
}
