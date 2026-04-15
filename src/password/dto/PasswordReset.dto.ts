import { IsEmail, IsNotEmpty } from 'class-validator';

export class passwordReset {
  @IsNotEmpty()
  @IsEmail()
  to: string;
}