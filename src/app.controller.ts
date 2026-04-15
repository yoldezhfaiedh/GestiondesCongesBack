import { Controller, Get, Post, UseGuards, Request } from '@nestjs/common'; // Corrected import
import { AppService } from './app.service';
import { LocalAuthGuard } from './auth/local-auth.guard';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @UseGuards(LocalAuthGuard)
  @Post('login')
  login(@Request() req): any { // Corrected parameter decorator
    // Get the details of the user
    return req.User;
  }
  

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }
}
