import { ArgumentsHost, Catch, WsExceptionFilter } from "@nestjs/common";
import { ValidationError } from "class-validator";
import { IsNotEmpty, IsString } from 'class-validator';
import { Socket, Server } from 'socket.io';
import { UseFilters, UsePipes, ValidationPipe } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';

@Catch(ValidationError)
export class WebsocketsExceptionFilter implements WsExceptionFilter {
  catch(exception: ValidationError, host: ArgumentsHost) {
    const socket = host.switchToWs().getClient();
    socket.emit('exception', {
      status: 'error',
      message: exception.toString(),
    });
  }
}

class ChatMessage {
  @IsNotEmpty()
  @IsString()
  Nom: string;
  
  @IsNotEmpty()
  @IsString()
  Message: string;
}

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
@UseFilters(new WebsocketsExceptionFilter())
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('text-chat')
  @UsePipes(new ValidationPipe())
  handleMessage(
    @MessageBody() message: ChatMessage,
    @ConnectedSocket() client: Socket,
  ) {
    this.server.emit('text-chat', {
      ...message,
      time: new Date().toDateString(),
    });
  }
}
