interface TemplateSenderEmailDto {
    to: string; // Email address of the recipient
    senderEmail: string; // Email address of the sender
    subject: string; // Subject of the email
    template: string; // Content of the email template
    // Other properties you may need for sending emails with templates
}
