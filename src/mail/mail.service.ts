import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import * as fs from 'fs';
import { UserDto } from 'src/users/dto/users.dto';
import { join } from 'path';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { ConfigService } from '@nestjs/config';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class NodeMailerService {
  constructor(
    private mailerService: MailerService,
    private config: ConfigService,
  ) {}
  async sendMail1(to: string, subject: string, html: string): Promise<void> {
    const url = process.env.BASE_URL_MAIL_CONFIRMATION;
    // const transporter = nodemailer.createTransport({
    //   host: 'smtp.gmail.com',
    //   port: 465,
    //   secure: true,
    //   auth: {
    //     user: 'hfaiedhyoldez@gmail.com',
    //     pass: 'itpn ksfv sstc lusq',
    //   },
    // });

    await this.mailerService.sendMail({
      // from: '"Yoldez" hfaiedhyoldez@gmail.com',
      to: to,
      subject: subject,
      // html: html,
      template: './confirmation',
      context: {
        url,
      },
      // url: url,
    });

    // await transporter.sendMail(message);
  }

  async sendMail(templateConfirmEmailDto: TemplateConfirmEmailDto): Promise<void> {

    await this.mailerService.sendMail({
      to: templateConfirmEmailDto.to,
      subject: templateConfirmEmailDto.subject,
      template: './confirmation',
      context: {
        url:templateConfirmEmailDto.url,
      },    });
  }

  async sendMailDepot(templateSenderEmailDto: TemplateSenderEmailDto): Promise<void> {
    const url = process.env.BASE_URL_MAIL_CONFIRMATION;

    await this.mailerService.sendMail({
      to: templateSenderEmailDto.to, // Email du Manager
      subject: templateSenderEmailDto.subject, // Sujet de l'e-mail
      template: './Depot', // Chemin vers le modèle "Depot.hbs"
      context: {
        senderEmail: templateSenderEmailDto.senderEmail, // Email de l'employé
        // Insérez d'autres données nécessaires pour le modèle ici si nécessaire
      },
    });
  }
  async sendMailAcceptation(templateSenderEmailDto: TemplateSenderEmailDto): Promise<void> {
    const url = process.env.BASE_URL_MAIL_CONFIRMATION;

    await this.mailerService.sendMail({
      to: templateSenderEmailDto.to, // Email du Manager
      subject: templateSenderEmailDto.subject, // Sujet de l'e-mail
      template: './Acceptation', // Chemin vers le modèle "Depot.hbs"
      context: {
        senderEmail: templateSenderEmailDto.senderEmail, // Email de l'employé
        // Insérez d'autres données nécessaires pour le modèle ici si nécessaire
      },
    });

    
  }
  async sendMailRefus(templateSenderEmailDto: TemplateSenderEmailDto): Promise<void> {
    const url = process.env.BASE_URL_MAIL_CONFIRMATION;

    await this.mailerService.sendMail({
      to: templateSenderEmailDto.to, // Email du Manager
      subject: templateSenderEmailDto.subject, // Sujet de l'e-mail
      template: './refus', // Chemin vers le modèle "Depot.hbs"
      context: {
        senderEmail: templateSenderEmailDto.senderEmail, // Email de l'employé
        // Insérez d'autres données nécessaires pour le modèle ici si nécessaire
      },
    });
}
async sendMailValidation(templateSenderEmailDto: TemplateSenderEmailDto): Promise<void> {
  const url = process.env.BASE_URL_MAIL_CONFIRMATION;

  await this.mailerService.sendMail({
    to: templateSenderEmailDto.to, // Email du Manager
    subject: templateSenderEmailDto.subject, // Sujet de l'e-mail
    template: './ValidationDecision',
    context: {
      senderEmail: templateSenderEmailDto.senderEmail, // Email de l'employé
      // Insérez d'autres données nécessaires pour le modèle ici si nécessaire
    },
  });
}

async sendMailAcceptationF(templateSenderEmailDto: TemplateSenderEmailDto): Promise<void> {
  const url = process.env.BASE_URL_MAIL_CONFIRMATION;

  await this.mailerService.sendMail({
    to: templateSenderEmailDto.to, // Email du Manager
    subject: templateSenderEmailDto.subject, // Sujet de l'e-mail
    template: './acceptationfinale',
    context: {
      senderEmail: templateSenderEmailDto.senderEmail, // Email de l'employé
      // Insérez d'autres données nécessaires pour le modèle ici si nécessaire
    },
  });
}
async sendMailRefusF(templateSenderEmailDto: TemplateSenderEmailDto): Promise<void> {
  const url = process.env.BASE_URL_MAIL_CONFIRMATION;

  await this.mailerService.sendMail({
    to: templateSenderEmailDto.to, 
    subject: templateSenderEmailDto.subject, 
    template: './refusfinal',
    context: {
      senderEmail: templateSenderEmailDto.senderEmail, 
    },
  });
}

async sendMailAnnulation(templateSenderEmailDto: TemplateSenderEmailDto): Promise<void> {
  const url = process.env.BASE_URL_MAIL_CONFIRMATION;

  await this.mailerService.sendMail({
    to: templateSenderEmailDto.to, 
    subject: templateSenderEmailDto.subject, 
    template: './Annulation',
    context: {
      senderEmail: templateSenderEmailDto.senderEmail, 
    },
  });
}



async sendMailSoustraction(templatessolde: templatessolde): Promise<void> {
  const url = process.env.BASE_URL_MAIL_CONFIRMATION;

  await this.mailerService.sendMail({
      to: templatessolde.to,
      subject: templatessolde.subject,
      template: './solde', 
      context: {
          senderEmail: templatessolde.senderEmail,
          joursDemande: templatessolde.joursDemande,
          solde: templatessolde.solde
      },
  });
}

async sendMailReset(templateConfirmEmailDto: TemplateConfirmEmailDto): Promise<void> {

  await this.mailerService.sendMail({
    to: templateConfirmEmailDto.to,
    subject: templateConfirmEmailDto.subject,
    template: './resetpassword',
    context: {
      url:templateConfirmEmailDto.url,
    },    });
}

}