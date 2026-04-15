import { Controller, Post, Body } from '@nestjs/common';
import { ChatGateway } from './chat.gateway'; // Import your ChatGateway

@Controller('chat') // Define your controller route prefix, e.g., '/api'
export class chatController {
  constructor(private readonly chatGateway: ChatGateway) {}

  @Post('send_message')
  async sendMessage(@Body() messageDto: { message: string }) {
    // Extract the message from the messageDto
    const { message } = messageDto;

    // Trigger the 'send_message' WebSocket event internally
    this.chatGateway.server.emit('receive_message', message);

    // Return a response indicating success
    return { message: 'Message sent successfully' };
  }
}
