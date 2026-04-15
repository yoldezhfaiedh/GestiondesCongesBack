import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Patch,
  Delete,
  InternalServerErrorException,
  Request,Req,
  NotFoundException,
  UseGuards,
  Res,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { MessagingService } from './messaging.service';
import { CreateMessagingDto } from './dto/create-messaging.dto';
import { UpdateMessagingDto } from './dto/update-messaging.dto';
import { AddResponseDto } from './dto/add-response.dto';
import { UsersService } from 'src/users/users.service';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { NotificationsService } from 'src/notifications/notifications.service';
import { NodeMailerService } from 'src/mail/mail.service';
import { Response } from 'express';
import { AuthMiddleware } from 'src/auth/guards/user.guard';
import { UserDocument } from 'src/users/models/users.models';

@ApiTags('Messaging')
@Controller('messaging')
export class MessagingController {
  constructor(
    private readonly messagingService: MessagingService,
    private readonly userService: UsersService,
    private readonly notificationService: NotificationsService,
 ) {}

  // @UseGuards(AuthMiddleware)
  @ApiBearerAuth()
  @Post()
  async createConversation(
    @Body() createMessagingDto: CreateMessagingDto,
    @Request() req:any,
        @Res() res: Response,
  ) {
    try {
      const sender1 = await this.userService.findById(req.user._id);
      if (!sender1) {
        throw new NotFoundException('sender not found');
      }
const sender = sender1._id.toString() 
      const ceratedMessaging = await this.messagingService.create(
        createMessagingDto,
        sender1    
 );

      return res.status(HttpStatus.CREATED).json({
        success: true,
        message: 'messaging has been created successfully',
        messaging: ceratedMessaging,
      });
    } catch (error) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: 'perPage',
    required: false,
    type: Number,
  })
  @UseGuards(AuthMiddleware)
  @ApiBearerAuth()
  @Get(['','sent'])
  async findAll(
    @Req() req: any,
    @Query('page') page: number,
    @Query('perPage') perPage: number,
  ) {
    console.log(req?.user._id)
    const isSentRequest = req.url.includes('sent');
    try {
      const user = await this.userService.findById(req?.user._id);
      if (isSentRequest){
        return await this.messagingService.findAll(page, perPage, user, true);
      }
      return await this.messagingService.findAll(page, perPage, user);
    } catch (error) {
      throw new InternalServerErrorException(error.message);
    }
  }


  @UseGuards(AuthMiddleware)
  @ApiBearerAuth()
  @Get(':id')
  async findById(@Param('id') id: string) {
    try {
      return await this.messagingService.findById(id);
    } catch (error) {
      throw new InternalServerErrorException('Failed to fetch messaging by ID');
    }
  }

  @UseGuards(AuthMiddleware)
  @ApiBearerAuth()
  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateMessagingDto: UpdateMessagingDto,
    @Res() res: Response,
  ) {
    try {
      const updatedMessaging = await this.messagingService.update(
        id,
        updateMessagingDto,
      );
      return res.status(HttpStatus.CREATED).json({
        success: true,
        message: 'Messaging has been updated successfully',
        messaging: updatedMessaging,
      });
    } catch (error) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @UseGuards(AuthMiddleware)
  @ApiBearerAuth()
  @Delete(':id')
  async remove(@Param('id') id: string, @Res() res: Response) {
    try {
      const deletedMessaging = await this.messagingService.remove(id);
      return res.status(HttpStatus.CREATED).json({
        success: true,
        message: 'Messaging has been deleted successfully',
        response: deletedMessaging,
      });
    } catch (error) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
  }

  @UseGuards(AuthMiddleware)
  @Post(':id/add-response')
  async addResponse(
    @Param('id') id: string,
    @Body() addResponseDto: AddResponseDto,
    @Req() req: any,
    @Res() res: Response,
  ) {
    try {
      const sender = await this.userService.findById(req.user._id);
      if (!sender || !sender._id) {
        throw new NotFoundException('Sender not found');
      }
      const messaging = await this.messagingService.findById(id);
      if (!messaging || !messaging._id) {
        throw new NotFoundException('Messaging not found');
      }
      const response = await this.messagingService.addResponse(
        messaging._id.toString(),
        addResponseDto,
        sender,
        messaging,
      );
      return res.status(HttpStatus.CREATED).json({
        success: true,
        message: 'Response has been created successfully',
        response: response,
      });
    } catch (error) {
      return res.status(HttpStatus.BAD_REQUEST).json({
        success: false,
        message: error.message,
      });
    }
}}
