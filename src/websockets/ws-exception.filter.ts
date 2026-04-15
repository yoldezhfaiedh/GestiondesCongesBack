import { ArgumentsHost, Catch, WsExceptionFilter } from "@nestjs/common";
import { ValidationError } from "class-validator";

@Catch(ValidationError) // Importez ValidationError depuis 'class-validator'
export class WebsocketsExceptionFilter implements WsExceptionFilter {
  catch(exception: ValidationError, host: ArgumentsHost) {
    const socket = host.switchToWs().getClient();
    socket.emit('exception', {
      status: 'error',
      message: exception.toString(), // ou tout autre message personnalisé
    });
  }
}