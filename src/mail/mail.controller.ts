import { Body, Controller, Post } from "@nestjs/common";
import { NodeMailerService } from "./mail.service";
import { SendMailDto } from "../users/dto/SendMail.dto";

@Controller('mail')
export class MailController {
  constructor(private readonly nodeMailerService: NodeMailerService) {}


  }
