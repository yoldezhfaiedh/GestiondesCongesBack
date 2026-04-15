//  // Récupérer les emails de tous les gestionnaires du département
//  const ManagerEmails = await Promise.all(department.Managers.map(async ManagerId => {
//     const Manager = await this.usersService.findById1(ManagerId.toString());
//     return Manager ? Manager.Email : null;
//   }));

//   // Filtrer les gestionnaires sans email
//   const validManagerEmails = ManagerEmails.filter(email => email);

//   // Envoyer une notification à chaque Manager
//   if(user.Role == "Employe"){
//   for (const ManagerEmail of validManagerEmails) {
//               const notificationData = {
//                 receiver: ManagerEmail,
//                 sender: user.Email,
//                 contenu: `L'utilisateur ${user.Email} a soumis une demande de congé.`,
//                 TypeNotif: 'demande_conge',
//               };
//               await this.NotificationsService.createNotification(notificationData);
      
//               // Envoyer l'email au gestionnaire
//               await this.sendCongeEmail(ManagerEmail, `L'Employe ${user.Email} a soumis une demande de congé.`);
//             }
      
//             return savedConge;
//           } else if (user.Role === "Manager") {
//             // Si l'utilisateur est un gestionnaire, envoyer la notification aux responsables RH et administrateurs
//             const rhAndAdminUsers = await this.usersService.getUsersByRole(["Responsable Rh", "admin"]);
//             const rhAndAdminEmails = rhAndAdminUsers.map(user => user.Email);
      
//             for (const email of rhAndAdminEmails) {
//               const notificationData = {
//                 receiver: email,
//                 sender: user.Email,
//                 contenu: `Le Manager ${user.Email} a soumis une demande de congé.`,
//                 TypeNotif: 'demande_conge',
//               };
//               await this.NotificationsService.createNotification(notificationData);
      
//               // Envoyer l'email aux responsables RH et administrateurs
//               await this.sendCongeEmail(email, `Le Manager ${user.Email} a soumis une demande de congé.`);
//             }
      
//             return savedConge;
//           } else if (user.Role === "Responsable Rh") {
//             // Si l'utilisateur est un responsable RH, envoyer la notification aux administrateurs
//             const adminUsers = await this.usersService.getUsersByRole("admin");
//             const adminEmails = adminUsers.map(user => user.Email);
      
//             for (const email of adminEmails) {
//               const notificationData = {
//                 receiver: email,
//                 sender: user.Email,
//                 contenu: `Le responsable RH ${user.Email} a soumis une demande de congé.`,
//                 TypeNotif: 'demande_conge',
//               };
//               await this.NotificationsService.createNotification(notificationData);
      
//               // Envoyer l'email aux administrateurs
//               await this.sendCongeEmail(email, `Le Responsable Rh ${user.Email} a soumis une demande de congé.`);
//             }
      
//             return savedConge;
//           }
//         } catch (error) {
//           console.error('Error creating congé:', error);
//           throw new HttpException('Failed to create congé', HttpStatus.INTERNAL_SERVER_ERROR);
//         }
//       }
      
//       // Fonction pour envoyer un e-mail
//       async sendCongeEmail(email: string, contenu: string): Promise<void> {
//         if (!email) {
//           throw new HttpException('Recipient email address is not defined', HttpStatus.INTERNAL_SERVER_ERROR);
//         }
      
//         const subject = 'Suivi Congé';
//         const htmlContent = `<p>${contenu}</p>`;
//         try {
//           await this.NodeMailerService.sendMail(email, subject, htmlContent);
//           console.log('Suivi congé email sent successfully');
//         } catch (error) {
//           console.error('Error sending follow-up email for congé:', error);
//           throw new HttpException('Failed to send follow-up email for congé', HttpStatus.INTERNAL_SERVER_ERROR);
//         }